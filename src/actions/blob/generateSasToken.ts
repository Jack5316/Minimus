"use server";

import { BlobServiceClient, StorageSharedKeyCredential, BlobSASPermissions, generateBlobSASQueryParameters } from "@azure/storage-blob";

// Initialize Azure Blob Storage client
const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING || "";
const containerName = process.env.AZURE_STORAGE_CONTAINER_NAME || "";

// Parse connection string to get account name and key
function getStorageCredentialsFromConnectionString(connectionString: string): { accountName: string, accountKey: string } | null {
  try {
    const accountName = connectionString.match(/AccountName=([^;]+)/i)?.[1];
    const accountKey = connectionString.match(/AccountKey=([^;]+)/i)?.[1];
    
    if (!accountName || !accountKey) {
      console.error("Failed to extract account name or key from connection string");
      return null;
    }
    
    return { accountName, accountKey };
  } catch (error) {
    console.error("Error parsing connection string:", error);
    return null;
  }
}

/**
 * Generates a SAS token for a blob that expires in the specified number of hours
 */
export async function generateSasToken(blobName: string, expiryHours: number = 24): Promise<string> {
  try {
    const credentials = getStorageCredentialsFromConnectionString(connectionString);
    
    if (!credentials) {
      throw new Error("Failed to get storage credentials from connection string");
    }
    
    const { accountName, accountKey } = credentials;
    const sharedKeyCredential = new StorageSharedKeyCredential(accountName, accountKey);
    
    // Set the expiry time
    const expiryTime = new Date();
    expiryTime.setHours(expiryTime.getHours() + expiryHours);
    
    // Define permissions (read-only access)
    const permissions = new BlobSASPermissions();
    permissions.read = true;
    
    // Generate SAS token
    const sasToken = generateBlobSASQueryParameters({
      containerName,
      blobName,
      permissions,
      expiresOn: expiryTime,
    }, sharedKeyCredential).toString();
    
    return sasToken;
  } catch (error) {
    console.error("Error generating SAS token:", error);
    throw new Error("Failed to generate SAS token");
  }
}

/**
 * Generates a full URL with SAS token for a blob
 */
export async function generateBlobUrlWithSas(blobUrl: string, expiryHours: number = 24): Promise<string> {
  try {
    // Extract the blob name from the URL
    const url = new URL(blobUrl);
    const pathParts = url.pathname.split('/');
    const blobName = pathParts[pathParts.length - 1];
    
    // Generate SAS token
    const sasToken = await generateSasToken(blobName, expiryHours);
    
    // Append SAS token to URL
    return `${blobUrl}?${sasToken}`;
  } catch (error) {
    console.error("Error generating blob URL with SAS:", error);
    return blobUrl; // Return original URL if we can't generate SAS
  }
}

/**
 * Updates all file URLs in the database with SAS tokens
 * This can be run periodically to refresh SAS tokens
 */
export async function refreshAllFileSasTokens(): Promise<{ success: boolean, message: string }> {
  // This would be implemented to refresh all SAS tokens in the database
  // Not implemented in this example as it would require additional database work
  return {
    success: false,
    message: "Not implemented yet"
  };
}
