"use server";

import { prisma } from "@/lib/prisma";

export async function getCreationBySlug(slug: string) {
  try {
    const creation = await prisma.modelCreation.findUnique({
      where: { slug },
      select: { creationID: true }
    });
    
    return creation;
  } catch (error) {
    console.error("Error fetching creation by slug:", error);
    throw new Error("Failed to fetch creation");
  }
}
