"use server";

import { prisma } from "@/lib/prisma";

export async function deleteCreation(creationId: number) {
    
    try {
        // Get the creation data first to check if we need to clean up any cloud storage files
        const creation = await prisma.modelCreation.findUnique({
            where: {
                creationID: creationId,
            },
            select: {
                downloadFilePath: true,
                imageUrl: true,
                files: true, // Get associated files to clean up
            },
            include: {
                files: true,
            }
        });

        // TODO: Add cleanup for downloadFilePath, imageUrl, and all associated files from cloud storage
        // This would require implementing a deleteFile function in your blob actions

        // Delete creation with cascade to handle dependent records
        await prisma.modelCreation.delete({
            where: {
                creationID: creationId,
            },
        });
        
        return true;
    } catch (error) {
        console.error("Error deleting creation:", error);
        throw new Error("Failed to delete creation. There might be associated records preventing deletion.");
    }
}