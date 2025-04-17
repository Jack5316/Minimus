"use server";

import { prisma } from "@/lib/prisma";

export async function addCreationComment(content: string, contentId: number, userId: number) {
    
    try {
        // Create a new comment for the model
        await prisma.modelCreationComments.create({
            data: {
                creationCommentContent: content,
                creationID: contentId,
                userID: userId,
            },
        });
        
        //get the latest model comment data
        const newComment = await prisma.modelCreationComments.findFirst({
            where: {
                creationID: contentId,
                userID: userId,
                creationCommentContent: content,
            },
            include: {
                user: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return newComment;

    } catch (error) {
        console.error("Error adding model comment:", error);
        return;
    }
}