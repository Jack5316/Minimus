"use server";

import {
    BlobServiceClient,
    StorageSharedKeyCredential,
    generateBlobSASQueryParameters,
    BlobSASPermissions,
    SASProtocol,
  } from "@azure/storage-blob";

  

export async function generateSASToken() {

    const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME!;
    const accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY!;
    const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME!;
    const blobName = "COVID.jpg";
    
    const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
    
    const blobUrl = `https://${accountName}.blob.core.windows.net/${containerName}/${blobName}`;

    
    const expiresOn = new Date(new Date().valueOf() + 3600 * 1000); // 1 hour from now
    
    const sasToken = generateBlobSASQueryParameters(
        {
        containerName,
        blobName,
        permissions: BlobSASPermissions.parse("r"), // read-only
        startsOn: new Date(),
        expiresOn,
        protocol: SASProtocol.Https,
        },
        sharedKeyCredential
    ).toString();
    
    const blobDownloadUrl = `${blobUrl}?${sasToken}`;
    return blobDownloadUrl;
}
  