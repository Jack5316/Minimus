"use server";

import { uploadCreationFile } from "@/lib/azure-storage";
import { prisma } from "@/lib/prisma";

/**
 * Upload files for a creation
 * @param thumbnailFile The thumbnail file (optional)
 * @param regularFiles Array of regular files to upload
 * @param creationId The ID of the creation
 * @returns Object containing the thumbnail URL and array of file URLs
 */
export async function uploadCreationFiles(
  thumbnailFile: File | null,
  regularFiles: File[],
  creationId: number
): Promise<{ thumbnailUrl: string | null, fileUrls: string[] }> {
  try {
    console.log(`Starting upload for creation ${creationId}: ${thumbnailFile ? '1 thumbnail' : 'no thumbnail'} and ${regularFiles.length} files`);

    const startTime = Date.now();
    const uploadPromises = [];
    let thumbnailUrl: string | null = null;

    // Upload thumbnail if provided
    if (thumbnailFile) {
      const thumbnailPromise = uploadCreationFile(thumbnailFile, creationId, true)
        .then(url => {
          thumbnailUrl = url;
          console.log(`Thumbnail uploaded: ${url}`);
          return url;
        })
        .catch(error => {
          console.error("Error uploading thumbnail:", error);
          throw error;
        });

      uploadPromises.push(thumbnailPromise);
    }

    // Upload regular files
    const fileUrlPromises = regularFiles.map(file => 
      uploadCreationFile(file, creationId, false)
        .then(url => {
          console.log(`File uploaded: ${url}`);
          return url;
        })
        .catch(error => {
          console.error(`Error uploading file ${file.name}:`, error);
          throw error;
        })
    );

    uploadPromises.push(...fileUrlPromises);

    // Wait for all uploads to complete
    const results = await Promise.all(uploadPromises);
    
    // Filter out the thumbnail URL to get just the file URLs
    const fileUrls = thumbnailFile 
      ? results.filter(url => url !== thumbnailUrl) 
      : results;

    const endTime = Date.now();
    console.log(`Upload completed in ${(endTime - startTime) / 1000} seconds`);

    // Update the creation's imageUrl if a thumbnail was uploaded
    if (thumbnailUrl) {
      await prisma.modelCreation.update({
        where: { creationID: creationId },
        data: { imageUrl: thumbnailUrl }
      });
    }

    return {
      thumbnailUrl,
      fileUrls
    };
  } catch (error) {
    console.error("Error in creation file upload:", error);
    throw new Error("Failed to upload creation files");
  }
}
