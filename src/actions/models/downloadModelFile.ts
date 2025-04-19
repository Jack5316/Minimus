"use server";

import { prisma } from "@/lib/prisma";

/**
 * Get a download URL for a model file
 * @param modelId The ID of the model
 * @returns A URL that can be used to download the model file
 */
export async function getModelFileDownloadUrl(modelId: number): Promise<string> {
  try {
    const model = await prisma.model.findUnique({
      where: { modelID: modelId }
    });

    if (!model) {
      throw new Error("Model not found");
    }

    if (!model.downloadFilePath) {
      throw new Error("Model has no download file");
    }

    // Increment download count for the model
    await prisma.model.update({
      where: { modelID: modelId },
      data: { views: { increment: 1 } }
    });

    // Return a URL to our server endpoint that will serve the file
    return `/api/blob/download-model?modelId=${modelId}`;
  } catch (error) {
    console.error("Error generating model file download URL:", error);
    throw new Error("Failed to generate download URL");
  }
}
