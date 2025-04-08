// lib/services/modelServices.tsx
import { getPrismaClient } from "@/lib/prisma";
// import { notFound } from 'next/navigation';

export const getAllModels = async () => {
  try {
    // During build time, return empty array to avoid database connection
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      return [];
    }
    
    const models = await getPrismaClient().model.findMany();
    return models;
  } catch (error) {
    console.error("Failed to fetch models:", error);
    // Return empty array instead of throwing during build
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      return [];
    }
    throw new Error("Failed to fetch models");
  }
}

export async function getModelById(id: number) {
  try {
    // During build time, return null to avoid database connection
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      return null;
    }
    
    const model = await getPrismaClient().model.findUnique({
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
    // During build time, return null to avoid database connection
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      return null;
    }
    
    const model = await getPrismaClient().model.findFirst({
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
