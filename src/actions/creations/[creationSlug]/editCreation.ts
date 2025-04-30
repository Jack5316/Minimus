"use server";

import { prisma } from "@/lib/prisma";
import * as z from "zod";
import { uploadImages } from "@/actions/blob/upload/images/uploadImages";
import { uploadFile } from "@/actions/blob/upload/downloads/uploadFile";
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
});


interface CreationUploadFormProps {
    title: string;
    summary: string;
    fullDescription: string;
    modelId: string;
    licenseId: string;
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

        const creation = await prisma.modelCreation.update({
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

        let deleteFileSuccess = true;
        if (file) {
          if (creation.downloadFilePath !== "#") {
            // Get the blob name for the singular download file
            const downloadBlobName = creation.downloadFilePath.slice(73);

            //call server action to delete them on Azure BLOB
            deleteFileSuccess = downloadBlobName 
                ? await deleteDownload(false, downloadBlobName) 
                : false;
          }

          if (deleteFileSuccess) {
            const fileUrl = await uploadFile(file.file, false, uniqueSlug);
            await prisma.modelCreation.update({
              where: {
                creationID: creationId,
              },
              data: {
                downloadFilePath: fileUrl,
              },
            });
          }
        }

        if (photos) {

          // Find the image URLs that are currently stored on Azure BLOB
          const imageUrls = await prisma.creationFile.findMany({
            where : {
                creationId: creationId
            },
            select : {
                fileUrl: true
            }
          });

          let imageSuccess = true;

          for (const url of imageUrls) {
              const imageBlobName = url?.fileUrl.slice(71);
              const success = await deleteImage(false, imageBlobName);
              if (!success) {
                  imageSuccess = false;
                  throw new Error("Error deleting images.")
              }
          }
          if (imageSuccess)
          {
            await prisma.creationFile.deleteMany({
              where: {
                creationId: creationId,
              },
            });
          }

          const id = creation.creationID;
          const thumbnailUrl = await uploadImages(false, id, photos, uniqueSlug);
          await prisma.modelCreation.update({
            where: {
              creationID: id,
            },
            data: {
              imageUrl: thumbnailUrl,
            },
          });
        }

        return uniqueSlug;

    } catch (error) {
        console.error("Error validating or processing data:", error);
        return;
    }



}