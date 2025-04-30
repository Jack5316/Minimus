"use server";

import { prisma } from "@/lib/prisma";

export async function getAllModelTitles() {
    try {
        const models = await prisma.model.findMany({
            select: {
                modelID: true,
                title: true,
            },
            orderBy: {
                modelID: "asc",
            },
        })
        return models;
    } catch (error) {
        console.error("Error fetching models:", error);        
        return [];
    }
}