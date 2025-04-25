"use server";

import { prisma } from "@/lib/prisma";
import * as z from "zod"
import { InteractionType, SizeType, DifficultyType } from "@prisma/client";
import { uploadFile } from "@/actions/blob/upload/downloads/uploadFile";
import { uploadImage } from "@/actions/blob/upload/images/uploadImage";
import { deleteDownload } from "@/actions/blob/delete/deleteDownload";
import { deleteImage } from "@/actions/blob/delete/deleteImage";
import { parse } from "path";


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
      imageUrl?: string;
      downloadFilePath?: string;
}

interface FileWithProgress {
  file: File;
  id: string;
  progress: number;
  uploaded: boolean;
  error?: string;
  url?: string;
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
  imageUrl: z.string().url().optional(),
  downloadFilePath: z.string().url().optional(),
})

export async function editModel(modelId: number, data: ModelUploadFormProps, file?: FileWithProgress, photo?: FileWithProgress) {
    try {

        // Validate the incoming data against the schema
        const parsedData = modelSchema.parse(data);

        // Generate a unique slug for the model
        const baseSlug = generateSlug(parsedData.title);
        const uniqueSlug = await ensureUniqueSlug(baseSlug);

        const relevantUrls = await prisma.model.findFirst({
          where : {
            modelID: modelId
          },
          select: {
            imageUrl: true,
            downloadFilePath: true,
          }
        })

        let fileUrl = parsedData?.downloadFilePath;
        const fileBLOB = fileUrl?.slice(70);

        let imageUrl = parsedData?.imageUrl;
        const imageBLOB = imageUrl?.slice(62);

        if (file) {
          //delete the old BLOB
          if (fileBLOB) {
            await deleteDownload(true, fileBLOB);
          }
          //upload the new BLOB
          fileUrl = await uploadFile(file.file, true, uniqueSlug);
        }

        if (photo) {
          //delete the old BLOB
          if (imageBLOB) {
            await deleteImage(true, imageBLOB);
          }
          //upload the new BLOB
          imageUrl = await uploadImage(photo.file, true, uniqueSlug);
        }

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
                downloadFilePath: fileUrl,
                imageUrl: imageUrl,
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