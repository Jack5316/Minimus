"use server";

import { prisma } from "@/lib/prisma";

export async function likeCreation(creationID: number, userID: number, liked: boolean) {
    
    try {
        //check if the user has already liked the creation
        await prisma.modelCreationUpvote.upsert({
            where: { userID_creationID: { creationID: creationID, userID: userID } },  // Unique key for finding the record
            update: { isLiked: liked },  // Update the `isLiked` field
            create: { creationID: creationID, userID: userID, isLiked: liked},  // Create a new record if it doesn't exist
        });

        return;

    } catch (error) {
        console.error("Error liking/unliking creation:", error);
        return;
    }
}