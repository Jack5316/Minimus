import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import * as z from "zod"
import { cookies } from "next/headers"
import jwt from "jsonwebtoken"
import { InteractionType, SizeType, DifficultyType } from "@prisma/client";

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
    const existing = await prisma.model.findUnique({
      where: { slug },
    });

    if (!existing) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}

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

const modelSchema = z.object({
  title: z.string().min(3).max(50),
  repoLink: z.string().url().min(1),
  summary: z.string().min(10).max(400),
  fullDescription: z.string().min(10),
  ethicalUse: z.string().min(10),
  licenseId: z.string().min(1),
  modelType: z.string().min(1),
  modelSize: z.string().min(1),
  modelDifficulty: z.string().min(1),
})

export async function createModel(data: ModelUploadFormProps, userID: number) {

    try {
        // Validate the incoming data against the schema
        const parsedData = modelSchema.parse(data);

        // Generate a unique slug for the model
        const baseSlug = generateSlug(parsedData.title);
        const uniqueSlug = await ensureUniqueSlug(baseSlug);

        // Create the model in the database
        const newModel = await prisma.model.create({
            data: {
                title: parsedData.title,
                slug: uniqueSlug,
                repoLink: parsedData.repoLink,
                summary: parsedData.summary,
                fullDescription: parsedData.fullDescription,
                ethicalUse: parsedData.ethicalUse,
                licenseId: Number(parsedData.licenseId),
                modelType: parsedData.modelType as InteractionType,
                modelSize: parsedData.modelSize as SizeType,
                modelDifficulty: parsedData.modelDifficulty as DifficultyType,
                userID: userID, // Associate the model with the user

                //other fields
                // Set default values for other required fields
                tagline: data.title,
                hardwareReqs: "Standard",
                instructions: [],
                exampleUsage: "",
                additionalResources: [],
                demoMediaUrl: "",
                useCases: [],
                downloadFilePath: "",
                videoFilePath: "",
                imageUrl: "https://placehold.co/600x400.png",
            },
        });

    } catch (error) {
        console.error("Error creating model:", error)
        return;
    }
}
