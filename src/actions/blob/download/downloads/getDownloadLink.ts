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
export async function getDownloadLink(blobPath: string, isModel: boolean) {
  console.log("getDownloadLink called with path:", blobPath);

  // Extract container name and blob name
  let containerName = isModel ? "model-download-files" : "creation-download-files";
  let blobName = blobPath;

  // Handle paths that might include the container name
  if (blobPath.includes('/')) {
    // If the path has a slash, assume format is "container/blob"
    const parts = blobPath.split('/');
    // Use the first part as container only if it doesn't start with '/'
    if (blobPath[0] !== '/' && parts.length > 1) {
      containerName = parts[0];
      // Join the rest as the blob name
      blobName = parts.slice(1).join('/');
    } else if (blobPath[0] === '/') {
      // If path starts with '/', remove the leading slash
      blobName = blobPath.substring(1);
    }
  }

  // Remove any leading slashes from blobName
  blobName = blobName.replace(/^\/+/, '');

  console.log("Using container:", containerName, "and blob:", blobName);

  const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME;
  const accountKey = process.env.AZURE_STORAGE_ACCOUNT_KEY;

  if (!accountName || !accountKey) {
    throw new Error("Azure storage credentials are not configured");
  }

  const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
  const blobUrl = `https://${accountName}.blob.core.windows.net/${containerName}/${blobName}`;

  const expiresOn = new Date(new Date().valueOf() + 3600 * 1000); // 1 hour from now

  // Generate the SAS token with read permissions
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
