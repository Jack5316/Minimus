"use server";

import { BlobServiceClient } from "@azure/storage-blob";

const blobServiceClient = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING || "");
const containerClient = blobServiceClient.getContainerClient(process.env.AZURE_STORAGE_CONTAINER_NAME || "");
const blockBlobClient = containerClient.getBlockBlobClient("COVID.jpg");


//dont use this function, use the other one in BLOB server action
export async function generateBlobDownloadURL() { 


        try {

            console.log("Tryhard")
            const response = await blockBlobClient.download(0);
            const blobData = await response.blobBody;
            if (blobData) {
                const tempUrl = URL.createObjectURL(blobData);
                return tempUrl;
            } else {
                throw new Error("Blob data is undefined.");
            }

        } catch (error) {
            console.error("Error generating blob download URL:", error);
            return null;
        }
}