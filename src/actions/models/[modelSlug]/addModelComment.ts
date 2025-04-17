"use server";

import { prisma } from "@/lib/prisma";

export async function addModelComment(content: string, contentId: number, userId: number) {
    
    try {
        // Create a new comment for the model
        await prisma.modelComment.create({
            data: {
                commentContent: content,
                modelID: contentId,
                userID: userId,
            },
        });

        //get the latest model comment data
        const newComment = await prisma.modelComment.findFirst({
            where: {
                modelID: contentId,
                userID: userId,
                commentContent: content,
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