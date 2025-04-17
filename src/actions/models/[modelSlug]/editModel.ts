"use server";

import { prisma } from "@/lib/prisma";
import * as z from "zod"
import { InteractionType, SizeType, DifficultyType } from "@prisma/client";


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
    const existing = await prisma.model.findUnique({
      where: { slug },
    });

    if (!existing) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}
interface ModelUploadFormProps {
      title: string;
      repoLink: string;
      summary: string;
      fullDescription: string;
      ethicalUse: string;
      licenseId: string;
      modelType: string;
      modelSize: string;
      modelDifficulty: string;
}

const modelSchema = z.object({
  title: z.string().min(3).max(50),
  repoLink: z.string().url().min(1),
  summary: z.string().min(10).max(400),
  fullDescription: z.string().min(10),
  ethicalUse: z.string().min(10),
  licenseId: z.string().min(1),
  modelType: z.string().min(1),
  modelSize: z.string().min(1),
  modelDifficulty: z.string().min(1),
})

export async function editModel(modelId: number, data: ModelUploadFormProps) {
    try {

        // Validate the incoming data against the schema
        const parsedData = modelSchema.parse(data);

        // Generate a unique slug for the model
        const baseSlug = generateSlug(parsedData.title);
        const uniqueSlug = await ensureUniqueSlug(baseSlug);

        await prisma.model.update({
            where: {
                modelID: modelId,
            },
            data: {
                title: parsedData.title,
                slug: uniqueSlug,
                repoLink: parsedData.repoLink,
                summary: parsedData.summary,
                fullDescription: parsedData.fullDescription,
                ethicalUse: parsedData.ethicalUse,
                licenseId: Number(parsedData.licenseId),
                modelType: parsedData.modelType as InteractionType,
                modelSize: parsedData.modelSize as SizeType,
                modelDifficulty: parsedData.modelDifficulty as DifficultyType,
            },
        });

        return uniqueSlug;
    } catch (error) {
        console.error("Error updating model:", error);
        return;
    }
}