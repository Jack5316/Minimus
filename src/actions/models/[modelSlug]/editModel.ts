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

export async function editModel(modelId: number, data: ModelUploadFormProps, file?: any, photo?: any) {
    try {
        // Validate the incoming data against the schema
        const parsedData = modelSchema.parse(data);

        // Get the current model to check if we need to keep the current slug
        const currentModel = await prisma.model.findUnique({
            where: {
                modelID: modelId,
            }
        });

        // Only generate a new slug if the title has changed
        let uniqueSlug = currentModel?.slug || '';
        if (currentModel?.title !== parsedData.title) {
            const baseSlug = generateSlug(parsedData.title);
            uniqueSlug = await ensureUniqueSlug(baseSlug);
        }

        // Prepare update data
        const updateData: any = {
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
        };

        // Process file upload if provided
        if (file && file.file) {
            try {
                // Import the upload function only if needed
                const { uploadFile } = await import("@/actions/blob/upload/downloads/uploadFile");
                const downloadFilePath = await uploadFile(file.file, true, uniqueSlug);
                updateData.downloadFilePath = downloadFilePath;
            } catch (uploadError) {
                console.error("Error uploading model file:", uploadError);
            }
        }

        // Process photo upload if provided
        if (photo && photo.file) {
            try {
                // Import the upload function only if needed
                const { uploadImage } = await import("@/actions/blob/upload/images/uploadImage");
                const imageFilePath = await uploadImage(photo.file, true, uniqueSlug);
                updateData.imageUrl = imageFilePath;
            } catch (uploadError) {
                console.error("Error uploading model image:", uploadError);
            }
        }

        // Update the model with all changes
        await prisma.model.update({
            where: {
                modelID: modelId,
            },
            data: updateData,
        });

        return uniqueSlug;
    } catch (error) {
        console.error("Error updating model:", error);
        throw new Error("Failed to update model. Please try again.");
    }
}