"use server";

import {
    StorageSharedKeyCredential,
    generateBlobSASQueryParameters,
    BlobSASPermissions,
    SASProtocol,
  } from "@azure/storage-blob";


export async function generateSASTokenImage(blobName: string, isModel: boolean) {

    const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME!;
    const accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY!;
    const containerName = isModel ? "model-images" : "model-creation-images";
    
    const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
    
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
    
    return sasToken;
}
  