"use server";

import { generateSASTokenImage } from "@/actions/blob/images/generateSASTokenImage";

export async function getImageLink(blobName: string, isModel: boolean) {

    const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME!;
    const containerName = isModel ? "model-images" : "model-creation-images";
    
    const blobUrl = `https://${accountName}.blob.core.windows.net/${containerName}/${blobName}`;

    const imageSASToken = await generateSASTokenImage(blobName, isModel);

    return `${blobUrl}?${imageSASToken}`
}