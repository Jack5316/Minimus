"use server";

import { prisma } from "@/lib/prisma";

export async function deleteModel(modelId: number) {
    
    try {
        // Get the model data first to check if we need to clean up any cloud storage files
        const model = await prisma.model.findUnique({
            where: {
                modelID: modelId,
            },
            select: {
                downloadFilePath: true,
                imageUrl: true,
            }
        });

        // TODO: Add cleanup for downloadFilePath and imageUrl from cloud storage if needed
        // This would require implementing a deleteFile function in your blob actions

        // Delete model with cascade to handle dependent records
        await prisma.model.delete({
            where: {
                modelID: modelId,
            },
        });
        
        return true;
    } catch (error) {
        console.error("Error deleting model:", error);
        throw new Error("Failed to delete model. There might be associated records preventing deletion.");
    }
}