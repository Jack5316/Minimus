"use server";

import { prisma } from "@/lib/prisma";
import { InteractionType, SizeType, DifficultyType } from "@prisma/client";

interface ModelUploadFormProps {
      modelID: number;
      title: string;
      slug: string;
      repoLink: string;
      summary: string;
      fullDescription: string;
      ethicalUse: string;
      licenseId: number;
      modelType: string;
      modelSize: string;
      modelDifficulty: string;
}

export async function editModel(modelId: number, data: ModelUploadFormProps) {
    try {
        const updatedModel = await prisma.model.update({
            where: {
                modelID: modelId,
            },
            data: {
                title: data.title,
                slug: data.slug,
                repoLink: data.repoLink,
                summary: data.summary,
                fullDescription: data.fullDescription,
                ethicalUse: data.ethicalUse,
                licenseId: Number(data.licenseId),
                modelType: data.modelType as InteractionType,
                modelSize: data.modelSize as SizeType,
                modelDifficulty: data.modelDifficulty as DifficultyType,
            },
        });

        return true;
    } catch (error) {
        console.error("Error updating model:", error);
        return false;
    }
}