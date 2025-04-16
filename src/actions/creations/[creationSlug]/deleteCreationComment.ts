"use server";

import { prisma } from "@/lib/prisma";

export async function deleteCreationComment(commentId: number) {
    
    try {
        await prisma.modelCreationComments.delete({
            where: {
            creationCommentID: commentId,
            },
        });
        
        return true;
    } catch (error) {
        console.error("Error deleting comment:", error);
        return false;
    }
}