"use server";

import { BlobServiceClient } from "@azure/storage-blob";
import { prisma } from "@/lib/prisma";

// Initialize Azure Blob Storage client
const blobServiceClient = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING || "");
const containerClient = blobServiceClient.getContainerClient(process.env.AZURE_STORAGE_CONTAINER_NAME || "");

export async function uploadFile(file: File, creationId: number, isThumbail: boolean = false): Promise<string> {
  try {
    // Generate a unique file name
    const fileName = `${Date.now()}-${file.name.replace(/\s+/g, '-')}`;
    const blobClient = containerClient.getBlockBlobClient(fileName);
    
    // Convert File to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    
    // Upload the file to Azure Blob Storage
    await blobClient.uploadData(arrayBuffer, {
      blobHTTPHeaders: {
        blobContentType: file.type
      }
    });
    
    // Get the URL of the uploaded file
    const fileUrl = blobClient.url;
    
    // Save file metadata to the database
    await prisma.creationFile.create({
      data: {
        creationId,
        fileName: file.name,
        fileUrl,
        fileSize: file.size,
        fileType: file.type,
        isThumbnail
      }
    });
    
    // If this is a thumbnail, update the creation's imageUrl
    if (isThumbnail) {
      await prisma.modelCreation.update({
        where: { creationID: creationId },
        data: { imageUrl: fileUrl }
      });
    }
    
    return fileUrl;
  } catch (error) {
    console.error("Error uploading file:", error);
    throw new Error("Failed to upload file");
  }
}

export async function uploadFiles(files: File[], creationId: number): Promise<string[]> {
  try {
    const uploadPromises = files.map(file => uploadFile(file, creationId, false));
    return await Promise.all(uploadPromises);
  } catch (error) {
    console.error("Error uploading files:", error);
    throw new Error("Failed to upload files");
  }
}

export async function uploadThumbnail(file: File, creationId: number): Promise<string> {
  return uploadFile(file, creationId, true);
}
