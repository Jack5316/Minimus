"use server";

import { prisma } from "@/lib/prisma";
import * as z from "zod"

// Helper function to generate a URL-friendly slug
function generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
}

// Helper function to ensure slug uniqueness
async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existing = await prisma.modelCreation.findUnique({
      where: { slug },
    });

    if (!existing) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

const creationSchema = z.object({
  title: z.string().min(3).max(150),
  summary: z.string().min(10).max(400),
  fullDescription: z.string().min(10),
  modelId: z.string().min(1),
  licenseId: z.string().min(1),
});


interface CreationUploadFormProps {
    title: string;
    summary: string;
    fullDescription: string;
    modelId: string;
    licenseId: string;
}
  

export async function editCreation(data: CreationUploadFormProps, creationId: number) {

    try {
        // Validate the incoming data against the schema
        const parsedData = creationSchema.parse(data);

        // Generate a unique slug for the creation
        const baseSlug = generateSlug(parsedData.title);
        const uniqueSlug = await ensureUniqueSlug(baseSlug);

        await prisma.modelCreation.update({
            where: {
                creationID: creationId,
            },
            data: {
                title: parsedData.title,
                slug: uniqueSlug,
                summary: parsedData.summary,
                description: parsedData.fullDescription,
                modelID: Number(parsedData.modelId),
                licenseId: Number(parsedData.licenseId)
            },
        });

        return uniqueSlug;

    } catch (error) {
        console.error("Error validating or processing data:", error);
        return;
    }



}