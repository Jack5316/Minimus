"use server";

import { prisma } from "@/lib/prisma";

export async function deleteModelComment(commentId: number) {
    
    try {
        await prisma.modelComment.delete({
            where: {
            commentID: commentId,
            },
        });
        
        return true;
    } catch (error) {
        console.error("Error deleting comment:", error);
        return false;
    }
}