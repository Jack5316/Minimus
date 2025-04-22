"use server";

import {
    BlobServiceClient
} from "@azure/storage-blob";


export async function uploadFile(file: File, isModel: boolean, slug: string) {

    try {
        // connect to blob storage
        const blobServiceClient = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING || "");
        const containerName = isModel ? "model-download-files" : "creation-download-files";
        const containerClient = blobServiceClient.getContainerClient(containerName);

        //generate a unique file name
        const fileName = `${Date.now()}-${slug}-${file.name.replace(/\s+/g, '-')}`;
        const blobClient = containerClient.getBlockBlobClient(fileName);

        //convert file to arrayBuffer
        const arrayBuffer = await file.arrayBuffer();

        //upload the file to blob storage
        const uploadBlobResponse = await blobClient.uploadData(arrayBuffer, {
            blobHTTPHeaders: { 
                blobContentType: file.type,
            },
        });

        if (uploadBlobResponse._response.status === 200 || uploadBlobResponse._response.status === 201) {
            //get the URL
            const fileUrl = blobClient.url;
            return fileUrl;
        } else {
            throw new Error("File upload failed");
        }


    } catch (error) {
        console.error("Error creating BlobServiceClient:", error);
        return "#";
    }
}