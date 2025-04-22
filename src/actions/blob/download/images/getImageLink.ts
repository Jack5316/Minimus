"use server";

import {
    StorageSharedKeyCredential,
    generateBlobSASQueryParameters,
    BlobSASPermissions,
    SASProtocol,
  } from "@azure/storage-blob";

/**
 * Generates a complete download URL with SAS token for a blob in Azure Storage
 * @param blobPath The path to the blob, optionally including container name
 * @param isModel Boolean indicating if the blob is a model or creation
 * @returns A full URL with SAS token for direct download
 */
export async function getImageLink(blobName: string, isModel: boolean) {

    const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME!;
    const accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY!;
    const containerName = isModel ? "model-images" : "model-creation-images";
    
    const blobUrl = `https://${accountName}.blob.core.windows.net/${containerName}/${blobName}`;

    const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
    
    //generate the SAS token with read permissions
    const sasToken = generateBlobSASQueryParameters(
        {
        containerName,
        blobName,
        permissions: BlobSASPermissions.parse("r"), // read-only
        startsOn: new Date(),
        expiresOn: new Date(new Date().valueOf() + 3600 * 1000), // 1 hour from now,
        protocol: SASProtocol.Https,
        },
        sharedKeyCredential
    ).toString();

    const blobDownloadUrl = `${blobUrl}?${sasToken}`;
    return blobDownloadUrl;
}