"use server";

import { prisma } from "@/lib/prisma";
import { deleteDownload } from "@/actions/blob/delete/deleteDownload";
import { deleteImage } from "@/actions/blob/delete/deleteImage";

export async function deleteCreation(creationId: number) {
    
    try {

        //find the download URL that is currently stored on Azure BLOB
        const downloadUrl = await prisma.modelCreation.findFirst({
            where : {
                creationID: creationId
            },
            select : {
                downloadFilePath: true,
            }
        });

        let deleteFileSuccess = true;
        if (!(downloadUrl?.downloadFilePath === "#")) {
            
            //get the blob name for the singular download file and singular image file
            const downloadBlobName = downloadUrl?.downloadFilePath.slice(73);

            //call server action to delete them on Azure BLOB
            deleteFileSuccess = downloadBlobName 
                ? await deleteDownload(false, downloadBlobName) 
                : false;
        }

        //find the image URLs that are currently stored on Azure BLOB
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
        if (imageSuccess && deleteFileSuccess) {
            await prisma.modelCreation.delete({
                where: {
                creationID: creationId,
                },
            });
        }
        
        return true;
    } catch (error) {
        console.error("Error deleting creation:", error);
        return false;
    }
}