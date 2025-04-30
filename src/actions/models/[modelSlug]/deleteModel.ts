"use server";

import { prisma } from "@/lib/prisma";
import { deleteDownload } from "@/actions/blob/delete/deleteDownload";
import { deleteImage } from "@/actions/blob/delete/deleteImage";

export async function deleteModel(modelId: number) {
    
    try {

        //find the URLs that are currently stored on Azure BLOB
        const relevantUrls = await prisma.model.findFirst({
            where : {
                modelID: modelId
            },
            select : {
                downloadFilePath: true,
                imageUrl: true,
            }
        });

        let deleteFileSuccess = true;
        if ((relevantUrls?.downloadFilePath != "#" || relevantUrls?.downloadFilePath !== null ||
            relevantUrls?.downloadFilePath != ""
        )) {
        //get the blob name for the singular download file and singular image file
        const downloadBlobName = relevantUrls?.downloadFilePath.slice(70);
        
        //call server action to delete both of them on Azure BLOB
        deleteFileSuccess = downloadBlobName 
            ? await deleteDownload(true, downloadBlobName) 
            : false;
        }

        const imageBlobName = relevantUrls?.imageUrl.slice(62);
        const deleteImageSuccess = imageBlobName 
        ? await deleteImage(true, imageBlobName) 
        : false;

        //if both are successful, delete it from the DB itself
        if (deleteFileSuccess && deleteImageSuccess) {
            await prisma.model.delete({
                where: {
                modelID: modelId,
                },
            });
            return true;
        } else {
            throw new Error("Error deleting the model.");
        }
        
    } catch (error) {
        console.error("Error deleting model:", error);
        return false;
    }
}