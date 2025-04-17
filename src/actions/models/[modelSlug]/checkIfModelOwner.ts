"use server";

import { prisma } from "@/lib/prisma";

export async function checkIfModelOwner(modelId: number, userId: number) {

    try {
        // Check if the creation exists and belongs to the user
        const model = await prisma.model.findFirst({
            where: {
                modelID: modelId,
            },
            select: {
                userID: true, // Select only the userID field
            }
        });

        return model?.userID === userId; // Returns true if the model exists and belongs to the user, false otherwise
    } catch (error) {
        console.error("Error checking model ownership:", error);
        return false;
    }
}