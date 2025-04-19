"use server";

import { BlobServiceClient, ContainerClient, BlockBlobClient } from "@azure/storage-blob";
import { prisma } from "@/lib/prisma";
import { CONTAINERS } from "@/lib/azure-storage-constants";

// Initialize Azure Blob Storage client with account-level access key
const blobServiceClient = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING || "");

/**
 * Get a container client for the specified container
 * @param containerName The name of the container
 * @returns A ContainerClient for the specified container
 */
export async function getContainerClient(containerName: string): Promise<ContainerClient> {
  return blobServiceClient.getContainerClient(containerName);
}

/**
 * Upload a file to Azure Blob Storage
 * @param file The file to upload
 * @param containerName The name of the container to upload to
 * @param metadata Optional metadata to attach to the blob
 * @returns The URL of the uploaded file
 */
export async function uploadFileToBlobStorage(
  file: File,
  containerName: string,
  metadata?: Record<string, string>
): Promise<string> {
  try {
    // Get container client
    const containerClient = await getContainerClient(containerName);

    // Generate a unique file name
    const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
    const blobClient = containerClient.getBlockBlobClient(fileName);

    console.log(`Uploading file: ${fileName} (${(file.size / 1024 / 1024).toFixed(2)} MB) to ${containerName}`);

    // For small files (< 4MB), use simple upload
    if (file.size < 4 * 1024 * 1024) {
      const arrayBuffer = await file.arrayBuffer();
      await blobClient.uploadData(arrayBuffer, {
        blobHTTPHeaders: {
          blobContentType: file.type
        },
        metadata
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
        },
        metadata
      });
    }

    // Return the URL of the uploaded file
    return blobClient.url;
  } catch (error) {
    console.error("Error uploading file to blob storage:", error);
    throw new Error("Failed to upload file to blob storage");
  }
}

/**
 * Upload a creation file and save metadata to the database
 * @param file The file to upload
 * @param creationId The ID of the creation
 * @param isThumbnail Whether this is a thumbnail image
 * @returns The URL of the uploaded file
 */
export async function uploadCreationFile(
  file: File,
  creationId: number,
  isThumbnail: boolean = false
): Promise<string> {
  try {
    // Determine the appropriate container
    const containerName = isThumbnail ? CONTAINERS.CREATION_IMAGES : CONTAINERS.CREATION_FILES;

    // Upload the file to Azure Blob Storage
    const fileUrl = await uploadFileToBlobStorage(file, containerName, {
      creationId: creationId.toString(),
      isThumbnail: isThumbnail.toString()
    });

    // Save file metadata to the database
    const creationFile = await prisma.creationFile.create({
      data: {
        creationId,
        fileName: file.name,
        fileUrl,
        fileSize: file.size,
        fileType: file.type,
        isThumbail: isThumbnail
      }
    });

    return fileUrl;
  } catch (error) {
    console.error("Error uploading creation file:", error);
    throw new Error("Failed to upload creation file");
  }
}

/**
 * Upload a model file
 * @param file The file to upload
 * @param modelId The ID of the model
 * @param isImage Whether this is an image file
 * @returns The URL of the uploaded file
 */
export async function uploadModelFile(
  file: File,
  modelId: number,
  isImage: boolean = false
): Promise<string> {
  try {
    // Determine the appropriate container
    const containerName = isImage ? CONTAINERS.MODEL_IMAGES : CONTAINERS.MODEL_FILES;

    // Upload the file to Azure Blob Storage
    const fileUrl = await uploadFileToBlobStorage(file, containerName, {
      modelId: modelId.toString(),
      isImage: isImage.toString(),
      fileName: file.name
    });

    // Save file metadata to the database
    await prisma.modelFile.create({
      data: {
        modelId,
        fileName: file.name,
        fileUrl,
        fileSize: file.size,
        fileType: file.type,
        isImage
      }
    });

    return fileUrl;
  } catch (error) {
    console.error("Error uploading model file:", error);
    throw new Error("Failed to upload model file");
  }
}

/**
 * Get a file download URL for a creation file
 * @param fileId The ID of the file to download
 * @returns A URL that can be used to download the file
 */
export async function getFileDownloadUrl(fileId: number): Promise<string> {
  try {
    const file = await prisma.creationFile.findUnique({
      where: { id: fileId }
    });

    if (!file) {
      throw new Error("File not found");
    }

    // Increment download count for the creation
    await prisma.modelCreation.update({
      where: { creationID: file.creationId },
      data: { downloads: { increment: 1 } }
    });

    // Return a URL to our server endpoint that will serve the file
    return `/api/blob/download?fileId=${fileId}`;
  } catch (error) {
    console.error("Error generating file download URL:", error);
    throw new Error("Failed to generate download URL");
  }
}

/**
 * Get all files for a creation
 * @param creationId The ID of the creation
 * @returns An array of files
 */
export async function getCreationFiles(creationId: number) {
  try {
    const files = await prisma.creationFile.findMany({
      where: {
        creationId,
        isThumbail: false // Exclude thumbnails
      }
    });

    return files;
  } catch (error) {
    console.error("Error fetching creation files:", error);
    return [];
  }
}

/**
 * Get the thumbnail for a creation
 * @param creationId The ID of the creation
 * @returns The thumbnail file or null if not found
 */
export async function getCreationThumbnail(creationId: number) {
  try {
    const thumbnail = await prisma.creationFile.findFirst({
      where: {
        creationId,
        isThumbail: true
      }
    });

    return thumbnail;
  } catch (error) {
    console.error("Error fetching creation thumbnail:", error);
    return null;
  }
}

/**
 * Helper function to convert stream to buffer
 * @param readableStream The readable stream to convert
 * @returns A buffer containing the stream data
 */
async function streamToBuffer(readableStream: NodeJS.ReadableStream | undefined): Promise<Buffer> {
  if (!readableStream) {
    return Buffer.from([]);
  }

  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    readableStream.on('data', (data) => {
      chunks.push(Buffer.isBuffer(data) ? data : Buffer.from(data));
    });
    readableStream.on('end', () => {
      resolve(Buffer.concat(chunks));
    });
    readableStream.on('error', reject);
  });
}

/**
 * Get a blob from Azure Blob Storage by its URL
 * @param blobUrl The URL of the blob
 * @returns A buffer containing the blob data
 */
export async function getBlobByUrl(blobUrl: string): Promise<{ buffer: Buffer, contentType: string }> {
  try {
    // Parse the URL to extract container and blob name
    const url = new URL(blobUrl);
    const pathParts = url.pathname.split('/');

    // The container name is the first non-empty part after the leading slash
    let containerName = '';
    let blobPath = '';

    for (let i = 1; i < pathParts.length; i++) {
      if (pathParts[i] && !containerName) {
        containerName = pathParts[i];
      } else if (containerName && pathParts[i]) {
        blobPath += (blobPath ? '/' : '') + pathParts[i];
      }
    }

    if (!containerName || !blobPath) {
      throw new Error('Invalid blob URL format');
    }

    // Get the blob
    const containerClient = await getContainerClient(containerName);
    const blobClient = containerClient.getBlobClient(blobPath);

    // Download the blob
    const downloadResponse = await blobClient.download();

    // Convert stream to buffer
    const buffer = await streamToBuffer(downloadResponse.readableStreamBody);

    return {
      buffer,
      contentType: downloadResponse.contentType || 'application/octet-stream'
    };
  } catch (error) {
    console.error(`Error getting blob by URL: ${error}`);
    throw new Error(`Failed to get blob from URL: ${blobUrl}`);
  }
}

/**
 * Test the connection to Azure Blob Storage
 * @returns A result object indicating success or failure
 */
export async function testBlobConnection() {
  try {
    console.log("Starting Azure Blob Storage connection test...");

    // Check if connection string is set
    const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;

    if (!connectionString) {
      return {
        success: false,
        message: "Azure Storage connection string is not configured"
      };
    }

    // List containers to test connection
    const containers = [];
    for await (const container of blobServiceClient.listContainers()) {
      containers.push(container.name);
    }

    return {
      success: true,
      message: "Successfully connected to Azure Blob Storage",
      details: {
        containers
      }
    };
  } catch (error) {
    console.error("Error testing blob connection:", error);
    return {
      success: false,
      message: `Failed to connect to Azure Blob Storage: ${error instanceof Error ? error.message : String(error)}`
    };
  }
}
