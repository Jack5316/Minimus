"use server";

import { prisma } from "@/lib/prisma";

export async function editCreationComment(commendId: number, content: string) {
  
    try {
        await prisma.modelCreationComments.update({
            where: {
              creationCommentID: commendId,
            },
            data: {
              creationCommentContent: content,
            },
          });
        
          return;
    } catch (error) {
        console.error("Error updating comment:", error);
        return;
    }
}