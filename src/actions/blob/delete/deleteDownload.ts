"use server";

import { BlobServiceClient } from "@azure/storage-blob";

export async function deleteDownload(isModel: boolean, blobName: string) {

    //connect to Azure BLOB and connect to the container client
    const blobServiceClient = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING || "");
    const containerName = isModel ? "model-download-files" : "creation-download-files";
    const containerClient = blobServiceClient.getContainerClient(containerName);

    //delete the BLOB itself
    const blobClient = await containerClient.deleteBlob(blobName);

    //get the response of the blob client
    const deleteBlobResponse = blobClient._response.status

    //if the delete is successful return true
    if (deleteBlobResponse === 202) {
        return true;
    } else {
        return false;
    }

}