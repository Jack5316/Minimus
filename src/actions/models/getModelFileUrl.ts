"use server";

import { prisma } from "@/lib/prisma";

/**
 * Get a download URL for a specific model file
 * @param fileId The ID of the file to download
 * @returns A URL that can be used to download the file
 */
export async function getModelFileUrl(fileId: number): Promise<string> {
  try {
    const file = await prisma.modelFile.findUnique({
      where: { id: fileId },
      include: {
        model: true
      }
    });

    if (!file) {
      throw new Error("File not found");
    }

    // Increment download count for the model
    await prisma.model.update({
      where: { modelID: file.modelId },
      data: { views: { increment: 1 } }
    });

    // Return a URL to our server endpoint that will serve the file
    return `/api/blob/download-model-file?fileId=${fileId}`;
  } catch (error) {
    console.error("Error generating model file download URL:", error);
    throw new Error("Failed to generate download URL");
  }
}
