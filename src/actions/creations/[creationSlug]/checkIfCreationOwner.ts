"use server";

import { prisma } from "@/lib/prisma";

export async function checkIfCreationOwner(creationId: number, userId: number) {

    try {
        // Check if the creation exists and belongs to the user
        const creation = await prisma.modelCreation.findFirst({
            where: {
                creationID: creationId,
            },
            select: {
                userID: true, // Select only the userID field
            }
        });

        return creation?.userID === userId; // Returns true if the creation exists and belongs to the user, false otherwise
    } catch (error) {
        console.error("Error checking creation ownership:", error);
        return false;
    }
}