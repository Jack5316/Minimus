"use server";

import { prisma } from "@/lib/prisma";
// No longer using SAS tokens

export async function getCreationFiles(creationId: number) {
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

export async function getFileDownloadUrl(fileId: number) {
  try {
    const file = await prisma.creationFile.findUnique({
      where: { id: fileId }
    });

    if (!file) {
      throw new Error("File not found");
    }

    // Increment download count for the creation
    await prisma.modelCreation.update({
      where: { creationID: file.creationId },
      data: { downloads: { increment: 1 } }
    });

    // Use our server endpoint to proxy the download
    const serverUrl = `/api/blob/download?fileId=${fileId}`;

    return serverUrl;
  } catch (error) {
    console.error("Error generating file download URL:", error);
    throw new Error("Failed to generate download URL");
  }
}
