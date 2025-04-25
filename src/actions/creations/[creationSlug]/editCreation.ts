"use server";

import { prisma } from "@/lib/prisma";
import * as z from "zod";
import { uploadFile } from "@/actions/blob/upload/downloads/uploadFile";
import { uploadImages } from "@/actions/blob/upload/images/uploadImages";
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
  downloadFilePath: z.string().url().optional(),
  imageUrl: z.string().url().optional()
});


interface CreationUploadFormProps {
    title: string;
    summary: string;
    fullDescription: string;
    modelId: string;
    licenseId: string;
    downloadFilePath?: string;
    imageUrl?: string;
}

interface FileWithProgress {
  file: File;
  id: string;
  progress: number;
  uploaded: boolean;
  error?: string;
  url?: string;
}

  

export async function editCreation(data: CreationUploadFormProps, creationId: number, 
                                   file?: FileWithProgress, photos?: FileWithProgress[]) {

    try {
        // Validate the incoming data against the schema
        const parsedData = creationSchema.parse(data);

        // Generate a unique slug for the creation
        const baseSlug = generateSlug(parsedData.title);
        const uniqueSlug = await ensureUniqueSlug(baseSlug);

        //get the file url and the blob name
        let fileUrl = parsedData?.downloadFilePath;
        const fileBLOB = fileUrl?.slice(73);

        //if the user has input a new file
        if (file) {
          //delete BLOB
          if (fileBLOB) {
            await deleteDownload(false, fileBLOB);
          }
          //upload new BLOB
          fileUrl = await uploadFile(file.file, false, uniqueSlug);
        }

        //get the image urls and the blob names
        const imageUrls = await prisma.creationFile.findMany({
          where: {
            creationId: creationId
          },
          select: {
            fileUrl: true
          }
        })

        if (photos) {
          //delete BLOBs
          for (const url of imageUrls) {
            const fullUrl = url.fileUrl;
            const imageBLOBName = fullUrl.slice(71);
            const success = await deleteImage(false, imageBLOBName);
            if (!success) {
              throw new Error("Error editting image on Azure BLOB");
            }
          }
          
          //get the thumbnail image url
          parsedData.imageUrl = await uploadImages(false, creationId, photos, uniqueSlug);
          }

        await prisma.modelCreation.update({
            where: {
                creationID: creationId,
            },
            data: {
                title: parsedData.title,
                slug: uniqueSlug,
                summary: parsedData.summary,
                description: parsedData.fullDescription,
                imageUrl: parsedData.imageUrl,
                downloadFilePath: fileUrl,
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