"use server";

import { BlobServiceClient } from "@azure/storage-blob";
import { prisma } from "@/lib/prisma";

// Initialize Azure Blob Storage client
const blobServiceClient = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING || "");
const containerClient = blobServiceClient.getContainerClient(process.env.AZURE_STORAGE_CONTAINER_NAME || "");

/**
 * Optimized version of the file upload function that handles both thumbnails and regular files
 * in a single batch operation to improve performance
 */
export async function optimizedUploadFiles(
  thumbnailFile: File | null,
  regularFiles: File[],
  creationId: number
): Promise<{ thumbnailUrl: string | null, fileUrls: string[] }> {
  try {
    console.log(`Starting optimized upload for creation ${creationId}: ${thumbnailFile ? '1 thumbnail' : 'no thumbnail'} and ${regularFiles.length} files`);

    const startTime = Date.now();
    const uploadPromises = [];
    let thumbnailUrl: string | null = null;

    // Upload thumbnail if provided
    if (thumbnailFile) {
      const thumbnailPromise = uploadSingleFile(thumbnailFile, creationId, true)
        .then(url => {
          thumbnailUrl = url;
          return url;
        });
      uploadPromises.push(thumbnailPromise);
    }

    // Upload regular files
    const filePromises = regularFiles.map(file =>
      uploadSingleFile(file, creationId, false)
    );
    uploadPromises.push(...filePromises);

    // Wait for all uploads to complete
    const results = await Promise.all(uploadPromises);

    // Filter out the thumbnail URL from results to get file URLs
    const fileUrls = thumbnailFile
      ? results.slice(1) as string[]
      : results as string[];

    const endTime = Date.now();
    console.log(`Completed optimized upload in ${endTime - startTime}ms`);

    return {
      thumbnailUrl,
      fileUrls
    };
  } catch (error) {
    console.error("Error in optimized file upload:", error);
    throw new Error("Failed to upload files");
  }
}

/**
 * Helper function to upload a single file
 * Uses chunked upload for large files to improve reliability
 */
async function uploadSingleFile(file: File, creationId: number, isThumbnail: boolean): Promise<string> {
  try {
    // Generate a unique file name
    const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
    const blobClient = containerClient.getBlockBlobClient(fileName);

    console.log(`Uploading ${isThumbnail ? 'thumbnail' : 'file'}: ${fileName} (${(file.size / 1024 / 1024).toFixed(2)} MB)`);

    // For small files (< 4MB), use simple upload
    if (file.size < 4 * 1024 * 1024) {
      // Convert File to ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();

      // Upload the file to Azure Blob Storage
      await blobClient.uploadData(arrayBuffer, {
        blobHTTPHeaders: {
          blobContentType: file.type
        }
      });
    } else {
      // For larger files, use block blob upload with smaller chunks
      const CHUNK_SIZE = 1024 * 1024; // 1MB chunks
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const blockIds: string[] = [];

      // Upload file in chunks
      for (let i = 0; i < buffer.length; i += CHUNK_SIZE) {
        const chunk = buffer.slice(i, Math.min(i + CHUNK_SIZE, buffer.length));
        const blockId = Buffer.from(`block-${i.toString().padStart(10, '0')}`).toString('base64');
        blockIds.push(blockId);

        await blobClient.stageBlock(blockId, chunk, chunk.length);
        console.log(`Uploaded chunk ${blockIds.length} of ${Math.ceil(buffer.length / CHUNK_SIZE)} for ${fileName}`);
      }

      // Commit the blocks
      await blobClient.commitBlockList(blockIds, {
        blobHTTPHeaders: {
          blobContentType: file.type
        }
      });
    }

    // Get the URL of the uploaded file
    const fileUrl = blobClient.url;

    // Warning about public access
    console.warn(
      "WARNING: Your Azure Storage account does not allow public access to blobs. " +
      "This means that the file URLs will not be directly accessible in the browser. " +
      "To fix this, enable 'Allow Blob public access' in your Azure Storage account configuration, " +
      "or implement Shared Access Signatures (SAS) for secure access."
    );

    // Save file metadata to the database
    await prisma.creationFile.create({
      data: {
        creationId,
        fileName: file.name,
        fileUrl,
        fileSize: file.size,
        fileType: file.type,
        isThumbail: isThumbnail
      }
    });

    // If this is a thumbnail, update the creation's imageUrl
    if (isThumbnail) {
      console.log(`Updating creation ${creationId} imageUrl to: ${fileUrl}`);
      try {
        await prisma.modelCreation.update({
          where: { creationID: creationId },
          data: { imageUrl: fileUrl }
        });

        // Verify the update was successful
        const updatedCreation = await prisma.modelCreation.findUnique({
          where: { creationID: creationId },
          select: { imageUrl: true }
        });

        console.log(`Creation ${creationId} imageUrl after update: ${updatedCreation?.imageUrl}`);
      } catch (updateError) {
        console.error(`Error updating creation imageUrl:`, updateError);
        // Continue execution even if update fails
      }
    }

    console.log(`Successfully uploaded ${isThumbnail ? 'thumbnail' : 'file'}: ${fileName}`);
    return fileUrl;
  } catch (error) {
    console.error(`Error uploading ${isThumbnail ? 'thumbnail' : 'file'}:`, error);
    throw error;
  }
}
