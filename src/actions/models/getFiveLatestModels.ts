"use server";

import { prisma } from "@/lib/prisma";

export async function getFiveLatestModels() {
    try {
        const models = await prisma.model.findMany({
            take: 5,
            orderBy: {
                createdAt: "desc",
            },
        });

        // Ensure array fields are properly handled
        return models.map(model => ({
            ...model,
            instructions: Array.isArray(model.instructions) ? model.instructions : [],
            additionalResources: Array.isArray(model.additionalResources) ? model.additionalResources : [],
            useCases: Array.isArray(model.useCases) ? model.useCases : []
        }));
    } catch (error) {
        console.error("Error fetching models:", error);
        
        // If it's a known array field inconsistency error, return empty array
        if (error instanceof Error && 
            error.message.includes('Inconsistent column data: List field did not return an Array')) {
            console.warn('Handling array field inconsistency error by returning empty array');
            return [];
        }
        
        return [];
    }
}