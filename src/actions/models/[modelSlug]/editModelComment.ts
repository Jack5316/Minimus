"use server";

import { prisma } from "@/lib/prisma";

export async function editModelComment(commendId: number, content: string) {
  
    try {
        await prisma.modelComment.update({
            where: {
              commentID: commendId,
            },
            data: {
              commentContent: content,
            },
          });
        
          return;
    } catch (error) {
        console.error("Error updating comment:", error);
        return;
    }
}