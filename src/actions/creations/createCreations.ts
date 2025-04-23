"use server";

import { prisma } from "@/lib/prisma";
import * as z from "zod";
import { uploadFile } from "@/actions/blob/upload/downloads/uploadFile";
import { uploadImages } from "@/actions/blob/upload/images/uploadImages";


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

const creationSchema = z.object({
  title: z.string().min(3).max(150),
  summary: z.string().min(10).max(400),
  fullDescription: z.string().min(10),
  modelId: z.string().min(1),
  licenseId: z.string().min(1),
});

interface FileWithProgress {
  file: File;
  id: string;
  progress: number;
  uploaded: boolean;
  error?: string;
  url?: string;
}

interface CreationUploadFormProps {
    title: string;
    summary: string;
    fullDescription: string;
    modelId: string;
    licenseId: string;
}

export async function createCreation(data: CreationUploadFormProps, userID: number, file: FileWithProgress, photos: FileWithProgress[]) {
    
    try {

        // Validate the incoming data against the schema
        const parsedData = creationSchema.parse(data);

        // Generate a unique slug for the creation
        const baseSlug = generateSlug(parsedData.title);
        const uniqueSlug = await ensureUniqueSlug(baseSlug);

        //generate a URL for the file
        const downloadFilePath = await uploadFile(file.file, false, uniqueSlug); // Provide a default or appropriate file path

        // Create the new creation in the database
        const creation = await prisma.modelCreation.create({
            data: {
                title: parsedData.title,
                summary: parsedData.summary,
                description: parsedData.fullDescription,
                slug: uniqueSlug,
                modelID: Number(parsedData.modelId),
                licenseId: Number(parsedData.licenseId),
                userID: userID,
                promptsUsed: "", // Provide an empty array or appropriate value
                imageUrl: "", // Provide a default or appropriate image URL
                downloadFilePath: downloadFilePath, // Provide a default or appropriate file path
            },
        });

        // Handle the uploaded files (photos) if needed
        const id = creation.creationID;
        const thumbnailUrl = await uploadImages(false, id, photos, uniqueSlug);

        //update the thumbnail
        await prisma.modelCreation.update({
          where: {
            creationID: id
          },
          data: {
            imageUrl: thumbnailUrl
          }
        });

        return creation.slug;

    } catch (error) {
        console.error("Error creating creation:", error);
        return;
    }
}