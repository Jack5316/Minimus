"use server";

import { generateSASTokenFile } from "@/actions/blob/downloads/generateSASTokenFile";

export async function getDownloadLink(blobName: string, isModel: boolean) {

    const accountName = process.env.AZURE_STORAGE_ACCOUNT_NAME!;
    const containerName = isModel ? "model-download-files" : "creation-download-files";
    
    const blobUrl = `https://${accountName}.blob.core.windows.net/${containerName}/${blobName}`;

    const downloadSASToken = await generateSASTokenFile(blobName, isModel);

    return `${blobUrl}?${downloadSASToken}`
}