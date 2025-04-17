"use server";

import { prisma } from "@/lib/prisma";

export async function getFiveLatestCreations() {

    try {
        const creations = await prisma.modelCreation.findMany({
            take: 5,
            orderBy: {
                timePosted: "desc",
            },
        });

        return creations;
    } catch (error) {
        console.error("Error fetching creations:", error);
        return;
    }

}