"use client";

// DEPRECATED: This file is deprecated and will be removed in a future version.
// The application now uses a server-side approach for blob access instead of SAS tokens.

// Container-level SAS tokens for different containers
const CONTAINER_SAS_TOKENS: Record<string, string> = {
  // Creation download files container - expires on April 19, 2025
  "creation-download-files": "sp=racwdli&st=2025-04-19T09:00:55Z&se=2025-04-19T17:00:55Z&spr=https&sv=2024-11-04&sr=c&sig=W%2FKFwNjEIU10PxxO8sLbdLaieV%2B2s6zPg0WLsAXHo90%3D",

  // Model creation images container - expires on April 19, 2025
  "model-creation-images": "sp=racwdli&st=2025-04-19T09:05:23Z&se=2025-04-19T17:05:23Z&spr=https&sv=2024-11-04&sr=c&sig=PK2XNP7DWZbkDw9ExDjapGTfxdN27uk25dnS%2B5Llmjk%3D",

  // Add more containers here as you get their SAS tokens
  // "container-name": "sas-token-string",
};

/**
 * Extracts the container name from a blob URL
 * @param blobUrl The blob URL
 * @returns The container name or null if not found
 */
function extractContainerName(blobUrl: string): string | null {
  try {
    // Parse the URL
    const url = new URL(blobUrl);

    // The path is like "/container-name/blob-path"
    const pathParts = url.pathname.split('/');

    // The container name is the first non-empty part after the leading slash
    for (let i = 1; i < pathParts.length; i++) {
      if (pathParts[i]) {
        return pathParts[i];
      }
    }

    return null;
  } catch (error) {
    console.error("Error extracting container name:", error);
    return null;
  }
}

/**
 * Adds the appropriate container SAS token to a blob URL
 * @param blobUrl The original blob URL without SAS token
 * @returns The blob URL with SAS token appended
 */
export function addSasTokenToUrl(blobUrl: string): string {
  // Check if the URL is from Azure Blob Storage
  if (!blobUrl || (!blobUrl.includes(".blob.core.windows.net") && !blobUrl.includes("blob.storage.azure.com"))) {
    return blobUrl; // Not an Azure blob URL, return as is
  }

  // Check if URL already has a SAS token (contains '?')
  if (blobUrl.includes("?")) {
    return blobUrl; // URL already has parameters, return as is
  }

  // Extract the container name from the URL
  const containerName = extractContainerName(blobUrl);

  // If we can't determine the container or don't have a token for it, use the default (creation-download-files)
  const sasToken = containerName && CONTAINER_SAS_TOKENS[containerName]
    ? CONTAINER_SAS_TOKENS[containerName]
    : CONTAINER_SAS_TOKENS["creation-download-files"];

  // Append the SAS token
  return `${blobUrl}?${sasToken}`;
}

/**
 * Gets the base container URL with SAS token
 * @param containerName The name of the container (defaults to creation-download-files)
 * @returns The container URL with SAS token
 */
export function getContainerUrlWithSas(containerName: string = "creation-download-files"): string {
  // Get the SAS token for the specified container, or use the default if not found
  const sasToken = CONTAINER_SAS_TOKENS[containerName] || CONTAINER_SAS_TOKENS["creation-download-files"];

  return `https://minimisblobstorage.blob.core.windows.net/${containerName}?${sasToken}`;
}

/**
 * Lists all available container names with SAS tokens
 * @returns Array of container names
 */
export function getAvailableContainers(): string[] {
  return Object.keys(CONTAINER_SAS_TOKENS);
}
