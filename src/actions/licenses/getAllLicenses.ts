"use server";

import { prisma } from "@/lib/prisma";

export async function getAllLicenses() {
    try {
        const licenses = await prisma.license.findMany({
            select: {
                id: true,
                name: true,
            },
            orderBy: {
                name: 'asc',
            },
        });

        return licenses;
    } catch (error) {
        console.error("Error fetching licenses:", error);
        return [];
    }
}