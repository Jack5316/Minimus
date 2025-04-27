"use server";

import { prisma } from "@/lib/prisma";

export async function getCreationImages(creationID: number) {

    const imageUrls = await prisma.creationFile.findMany({
        where: {
            creationId: creationID
        },
        select: {
            id: true,
            fileUrl: true,
            fileName: true,
        }
    })

    return imageUrls;
}