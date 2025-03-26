// lib/services/modelServices.tsx
import { prisma } from "@/lib/prisma";
// import { notFound } from 'next/navigation';

export const getAllModels = async () => {
  try {
    const models = await prisma.model.findMany();
    return models;
  } catch (error) {
    console.error("Failed to fetch models:", error);
    throw new Error("Failed to fetch models");
  }
}

export async function getModelById(id: number) {
  try {
    const model = await prisma.model.findUnique({
      where: {
        modelID: parseInt(id.toString())
      }
    });
    return model;
  } catch (error) {
    console.error('Error fetching model:', error);
    return null;
  }
};

export async function getModelBySlug(slug: string) {
  try {
    const model = await prisma.model.findFirst({
      where: {
        slug: slug
      }
    });
    return model;
  } catch (error) {
    console.error('Error fetching model:', error);
    return null;
  }
};

// Helper function to generate slug from title
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-')     // Replace spaces with hyphens
    .trim();
}
