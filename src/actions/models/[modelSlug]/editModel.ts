"use server";

import { prisma } from "@/lib/prisma";
import * as z from "zod"
import { InteractionType, SizeType, DifficultyType } from "@prisma/client";
import { uploadFile } from "@/actions/blob/upload/downloads/uploadFile";
import { uploadImage } from "@/actions/blob/upload/images/uploadImage";
import { deleteDownload } from "@/actions/blob/delete/deleteDownload";
import { deleteImage } from "@/actions/blob/delete/deleteImage";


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
      modelDifficulty: string;
      ramRequiredGB: string;
      spaceRequiredMB: string;
      operatingSystem: string;
}

const modelSchema = z.object({
  title: z.string().min(3).max(50),
  repoLink: z.string().url().min(1),
  summary: z.string().min(10).max(400),
  fullDescription: z.string().min(10),
  ethicalUse: z.string().min(10),
  licenseId: z.string().min(1),
  modelType: z.string().min(1),
  modelDifficulty: z.string().min(1),
  ramRequiredGB: z.string().min(1),
  spaceRequiredMB: z.string().min(1),
  operatingSystem: z.string().min(1).max(50),
})

interface FileWithProgress {
  file: File;
  id: string;
  progress: number;
  uploaded: boolean;
  error?: string;
  url?: string;
}


export async function editModel(modelId: number, formData: ModelUploadFormProps, file?: FileWithProgress, photo?: FileWithProgress) {
    try {

        // Validate the incoming data against the schema
        const parsedData = modelSchema.parse(formData);

        // Generate a unique slug for the model
        const baseSlug = generateSlug(parsedData.title);
        const uniqueSlug = await ensureUniqueSlug(baseSlug);

        let modelSize: SizeType;
        const spaceRequiredMB = Number(parsedData.spaceRequiredMB);
        if (spaceRequiredMB > 0 && spaceRequiredMB <= 1) {
            modelSize = "small";
        } else if (spaceRequiredMB > 1 && spaceRequiredMB <= 100) {
            modelSize = "medium";
        } else {
            modelSize = "large";
        }

        const data = await prisma.model.update({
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
                modelSize: modelSize,
                modelDifficulty: parsedData.modelDifficulty as DifficultyType,

                //other fields
                ramRequiredGB: Number(parsedData.ramRequiredGB),
                spaceRequiredMB: Number(parsedData.spaceRequiredMB),
                operatingSystem: parsedData.operatingSystem,
            },
        });

        if (file) {
            const downloadBlobName = data?.downloadFilePath.slice(70);
            const deleteFileSuccess = downloadBlobName 
            ? await deleteDownload(true, downloadBlobName) 
            : false;

            if (deleteFileSuccess) {
                const fileUrl = await uploadFile(file.file, true, uniqueSlug);
                await prisma.model.update({
                    where: {
                        modelID: modelId,
                    },
                    data: {
                        downloadFilePath: fileUrl,
                    },
                });
            }
        }

        if (photo) {
            const imageBlobName = data?.imageUrl.slice(62);
            const deleteImageSuccess = imageBlobName 
                ? await deleteImage(true, imageBlobName) 
                : false;

            if (deleteImageSuccess) {
                const imageUrl = await uploadImage(photo.file, true, uniqueSlug);
            await prisma.model.update({
                where: {
                    modelID: modelId,
                },
                data: {
                    imageUrl: imageUrl,
                },
            });
            }
        }

        return uniqueSlug;
    } catch (error) {
        console.error("Error updating model:", error);
        return;
    }
}