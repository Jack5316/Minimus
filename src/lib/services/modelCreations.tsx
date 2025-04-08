// lib/services/modelCreations.tsx
import { getPrismaClient } from "@/lib/prisma"; 

export const getAllModelCreations = async () => {
  try {
    // During build time, return empty array to avoid database connection
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      return [];
    }
    
    const modelCreations = await getPrismaClient().modelCreation.findMany();
    return modelCreations;
  } catch (error) {
    console.error("Failed to fetch model creations:", error);
    // Return empty array instead of throwing during build
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      return [];
    }
    throw new Error("Failed to fetch model creations");
  }
};
