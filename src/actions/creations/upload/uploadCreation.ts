"use server"

import { BlobServiceClient } from '@azure/storage-blob';
import { prisma } from "@/lib/prisma";

export async function uploadCreation(title: string,
                                     summary: string,
                                     description: string,
                                     modelId: number,
                                     licenseId: number,
                                     base64Image: string,
                                     userID: number
                                     ) {

    //add azure blob storage
    const storageAccount = `${process.env.AZURE_STORAGE_ACCOUNT_NAME}`;
    const storageAccessKey = `${process.env.AZURE_BLOB_ACCESS_KEY}`;
    const connectionString = `${process.env.AZURE_BLOB_CONNECTION_STRING}`;

    const modelCreationImagesContainer = "model-creation-images";

    const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
    const getContainerClient = blobServiceClient.getContainerClient(modelCreationImagesContainer);
    const fileName = `${title.replace(/\s+/g, '-')}-${Date.now()}.jpeg`;
    const imageBuffer = Buffer.from(base64Image, 'base64');
    const blockBlobClient = getContainerClient.getBlockBlobClient(fileName);
    await blockBlobClient.uploadData(imageBuffer, { blobHTTPHeaders: { blobContentType: 'image/jpeg' } });
    
    const imageUrl = blockBlobClient.url;

    try {
        await prisma.modelCreation.create({
            data: {
                title: title,
                summary: summary,
                description: description,
                modelID: modelId,
                licenseId: licenseId,
                imageUrl: imageUrl,
                userID: userID,
                promptsUsed: "Not specified", //to update later
                slug: "temp",
            },
        })
    } catch (error) {
        console.error("Error uploading creation:", error);
        return;
    }
}