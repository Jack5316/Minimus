"use server";

import { prisma } from "@/lib/prisma";

export async function likeModel(modelID: number, userID: number, liked: boolean) {
    
    try {
        //check if the user has already liked the creation
        await prisma.modelUpvote.upsert({
            where: { userID_modelID: { modelID: modelID, userID: userID } },  // Unique key for finding the record
            update: { isLiked: liked },  // Update the `isLiked` field
            create: { modelID: modelID, userID: userID, isLiked: liked},  // Create a new record if it doesn't exist
        });

        return;

    } catch (error) {
        console.error("Error liking/unliking creation:", error);
        return;
    }
}