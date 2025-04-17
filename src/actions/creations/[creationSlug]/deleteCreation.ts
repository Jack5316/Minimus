"use server";

import { prisma } from "@/lib/prisma";

export async function deleteCreation(creationId: number) {
    
    try {
        await prisma.modelCreation.delete({
            where: {
            creationID: creationId,
            },
        });
        
        return true;
    } catch (error) {
        console.error("Error deleting creation:", error);
        return false;
    }
}