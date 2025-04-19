"use server";

import { prisma } from "@/lib/prisma";

/**
 * Get all files for a model
 * @param modelId The ID of the model
 * @returns An array of files
 */
export async function getModelFiles(modelId: number) {
  try {
    const files = await prisma.modelFile.findMany({
      where: {
        modelId,
        isImage: false // Exclude images
      },
      orderBy: {
        uploadedAt: 'desc'
      }
    });

    return files;
  } catch (error) {
    console.error("Error fetching model files:", error);
    return [];
  }
}
