"use server";

import { getFileDownloadUrl } from "@/lib/azure-storage";
import { prisma } from "@/lib/prisma";

/**
 * Get all files for a creation
 * @param creationId The ID of the creation
 * @returns An array of files
 */
export async function fetchCreationFiles(creationId: number) {
  try {
    const files = await prisma.creationFile.findMany({
      where: {
        creationId,
        isThumbail: false // Exclude thumbnails
      }
    });

    return files;
  } catch (error) {
    console.error("Error fetching creation files:", error);
    return [];
  }
}

/**
 * Get a download URL for a creation file
 * @param fileId The ID of the file to download
 * @returns A URL that can be used to download the file
 */
export async function getCreationFileDownloadUrl(fileId: number): Promise<string> {
  return getFileDownloadUrl(fileId);
}

/**
 * Download all files for a creation as a zip
 * @param creationId The ID of the creation
 * @returns A URL that can be used to download all files as a zip
 */
export async function downloadAllCreationFiles(creationId: number): Promise<string> {
  try {
    // Increment download count for the creation
    await prisma.modelCreation.update({
      where: { creationID: creationId },
      data: { downloads: { increment: 1 } }
    });

    // Return a URL to our server endpoint that will serve all files as a zip
    return `/api/blob/download-all?creationId=${creationId}`;
  } catch (error) {
    console.error("Error generating download URL for all files:", error);
    throw new Error("Failed to generate download URL");
  }
}
