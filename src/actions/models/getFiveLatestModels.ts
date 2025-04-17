"use server";

import { prisma } from "@/lib/prisma";

export async function getFiveLatestModels() {

    try {
        const models = await prisma.model.findMany({
            take: 5,
            orderBy: {
                createdAt: "desc",
            },
        });

        return models;
    } catch (error) {
        console.error("Error fetching creations:", error);
        return;
    }


}