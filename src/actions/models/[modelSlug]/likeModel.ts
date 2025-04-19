"use server";

import { prisma } from "@/lib/prisma";

export async function likeModel(modelID: number, userID: number, liked: boolean) {
    
    try {
        
        // Use transaction to ensure data consistency
        await prisma.$transaction(async (tx) => {
            // First try to find existing record
            const existing = await tx.modelUpvote.findUnique({
                where: { userID_modelID: { modelID: modelID, userID: userID } }
            });
            
            let record;
            
            if (existing) {
                // Update existing record
                record = await tx.modelUpvote.update({
                    where: { userID_modelID: { modelID: modelID, userID: userID } },
                    data: { isLiked: liked }
                });
            } else {
                // Create new record
                record = await tx.modelUpvote.create({
                    data: { 
                        modelID: modelID, 
                        userID: userID, 
                        isLiked: liked   // Force isLiked to be the exact value passed
                    }
                });
            }
            
            // Double-check the final state to ensure correctness
            const verification = await tx.modelUpvote.findUnique({
                where: { userID_modelID: { modelID: modelID, userID: userID } }
            });
            
            
            if (verification && verification.isLiked !== liked) {
                // Fix if somehow the value is wrong
                return await tx.modelUpvote.update({
                    where: { userID_modelID: { modelID: modelID, userID: userID } },
                    data: { isLiked: liked }
                });
            }
            
            return record;
        });
        
        
        

        return;

    } catch (error) {
        console.error("Error liking/unliking creation:", error);
        return;
    }
}