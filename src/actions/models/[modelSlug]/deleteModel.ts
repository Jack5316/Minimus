"use server";

import { prisma } from "@/lib/prisma";

export async function deleteModel(modelId: number) {
    
    try {
        await prisma.model.delete({
            where: {
            modelID: modelId,
            },
        });
        
        return true;
    } catch (error) {
        console.error("Error deleting model:", error);
        return false;
    }
}