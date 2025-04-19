"use server";

import { uploadModelFile } from "@/lib/azure-storage";
import { prisma } from "@/lib/prisma";

/**
 * Upload files for a model
 * @param coverImage The cover image file (optional)
 * @param downloadFile The downloadable file (optional)
 * @param modelId The ID of the model
 * @returns Object containing the cover image URL and download file URL
 */
export async function uploadModelFiles(
  coverImage: File | null,
  downloadFile: File | null,
  modelId: number
): Promise<{ coverImageUrl: string | null, downloadFileUrl: string | null }> {
  try {
    console.log(`Starting upload for model ${modelId}: ${coverImage ? 'with cover image' : 'no cover image'} and ${downloadFile ? 'with download file' : 'no download file'}`);

    const startTime = Date.now();
    const uploadPromises = [];
    let coverImageUrl: string | null = null;
    let downloadFileUrl: string | null = null;

    // Upload cover image if provided
    if (coverImage) {
      const coverImagePromise = uploadModelFile(coverImage, modelId, true)
        .then(url => {
          coverImageUrl = url;
          console.log(`Cover image uploaded: ${url}`);
          return url;
        })
        .catch(error => {
          console.error("Error uploading cover image:", error);
          throw error;
        });

      uploadPromises.push(coverImagePromise);
    }

    // Upload download file if provided
    if (downloadFile) {
      const downloadFilePromise = uploadModelFile(downloadFile, modelId, false)
        .then(url => {
          downloadFileUrl = url;
          console.log(`Download file uploaded: ${url}`);
          return url;
        })
        .catch(error => {
          console.error("Error uploading download file:", error);
          throw error;
        });

      uploadPromises.push(downloadFilePromise);
    }

    // Wait for all uploads to complete
    await Promise.all(uploadPromises);

    const endTime = Date.now();
    console.log(`Upload completed in ${(endTime - startTime) / 1000} seconds`);

    // Update the model's imageUrl and downloadFilePath if files were uploaded
    const updateData: any = {};
    if (coverImageUrl) {
      updateData.imageUrl = coverImageUrl;
    }
    if (downloadFileUrl) {
      updateData.downloadFilePath = downloadFileUrl;
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.model.update({
        where: { modelID: modelId },
        data: updateData
      });
    }

    return {
      coverImageUrl,
      downloadFileUrl
    };
  } catch (error) {
    console.error("Error in model file upload:", error);
    throw new Error("Failed to upload model files");
  }
}
