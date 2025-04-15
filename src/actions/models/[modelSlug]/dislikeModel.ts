"use server";

import { prisma } from "@/lib/prisma";

export async function dislikeModel(modelID: number, userID: number, disliked: boolean) {
    
    try {
        //check if the user has already liked the creation
        await prisma.modelDownvote.upsert({
            where: { userID_modelID: { modelID: modelID, userID: userID } },  // Unique key for finding the record
            update: { isDisliked: disliked },  // Update the `isLiked` field
            create: { modelID: modelID, userID: userID, isDisliked: disliked},  // Create a new record if it doesn't exist
        });

        return;

    } catch (error) {
        console.error("Error disliking/undisliking creation:", error);
        return;
    }
}