"use server";

import { prisma } from "@/lib/prisma";
import { uploadImage } from "@/actions/blob/upload/images/uploadImage";


interface FileWithProgress {
    file: File;
    id: string;
    progress: number;
    uploaded: boolean;
    error?: string;
    url?: string;
  }

/**
 * Uploads 1 or more creation images onto Azure 
 * @param isModel Boolean indicating if the blob is a model or creation
 * @param creationID To know which files are linked to which creation
 * @param files The files that are meant to be uploaded to Azure
 * @param slug The url that would be placed in the blob name
 * @returns A full URL containing the thumbnail image
 */
export async function uploadImages(isModel:boolean, creationID: number, files: FileWithProgress[], slug: string) {

    //prepare a variable to store the URLs of all the creation images 
    const imageUrls: string[] = [];
    let counter = 0;

    //iterate through the files
    for (const file of files) {
        const specificFile = file.file
        
        //get the file qualities
        const fileName = specificFile.name;
        const fileSize = specificFile.size;
        const fileType = specificFile.type;

        //if the photo is the first file, we want it to be the default
        let isThumnail = false;
        if (counter === 0) {
            isThumnail = true;
        }
        counter += 1;

        //call on upload Image to get the Azure BLOB url
        const uploadDate = new Date().toISOString();
        const fileUrl = await uploadImage(specificFile, isModel, slug);

        //if the fileUrl is successful, insert it in the creationFile table in the DB
        if (fileUrl) {
            const image = await prisma.creationFile.create({
                data: {
                    creationId: creationID,
                    fileName: fileName,
                    fileSize: fileSize,
                    fileType: fileType,
                    isThumbnail: isThumnail,
                    uploadedAt: uploadDate,
                    fileUrl: fileUrl,
                },
            });
            //append the urls to the list
            imageUrls.push(image.fileUrl);
        } else {
            throw new Error("Image upload failed");
        }
    }

    //return the thumbnail url
    return imageUrls[0];
}