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
  

export async function editCreation(data: CreationUploadFormProps, creationId: number, file?: any, photos?: any[]) {

    try {
        // Validate the incoming data against the schema
        const parsedData = creationSchema.parse(data);

        // Get the current creation to check if we need to keep the current slug
        const currentCreation = await prisma.modelCreation.findUnique({
            where: {
                creationID: creationId,
            }
        });

        // Only generate a new slug if the title has changed
        let uniqueSlug = currentCreation?.slug || '';
        if (currentCreation?.title !== parsedData.title) {
            const baseSlug = generateSlug(parsedData.title);
            uniqueSlug = await ensureUniqueSlug(baseSlug);
        }

        // Prepare update data
        const updateData: any = {
            title: parsedData.title,
            slug: uniqueSlug,
            summary: parsedData.summary,
            description: parsedData.fullDescription,
            modelID: Number(parsedData.modelId),
            licenseId: Number(parsedData.licenseId)
        };

        // Process file upload if provided
        if (file && file.file) {
            try {
                // Import the upload function only if needed
                const { uploadFile } = await import("@/actions/blob/upload/downloads/uploadFile");
                const downloadFilePath = await uploadFile(file.file, false, uniqueSlug);
                updateData.downloadFilePath = downloadFilePath;
            } catch (uploadError) {
                console.error("Error uploading creation file:", uploadError);
            }
        }

        // Process photo uploads if provided
        if (photos && photos.length > 0) {
            try {
                // Import the upload function only if needed
                const { uploadImages } = await import("@/actions/blob/upload/images/uploadImages");
                const thumbnailUrl = await uploadImages(false, creationId, photos, uniqueSlug);
                updateData.imageUrl = thumbnailUrl;
            } catch (uploadError) {
                console.error("Error uploading creation images:", uploadError);
            }
        }

        // Update the creation with all changes
        await prisma.modelCreation.update({
            where: {
                creationID: creationId,
            },
            data: updateData,
        });

        return uniqueSlug;

    } catch (error) {
        console.error("Error validating or processing data:", error);
        throw new Error("Failed to update creation. Please try again.");
    }


}