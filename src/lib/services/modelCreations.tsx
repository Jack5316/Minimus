// lib/services/modelServices.tsx
import { prisma } from "@/lib/prisma"; 

export const getAllModelCreations = async () => {
  try {
    const modelCreations = await prisma.modelCreation.findMany();
    return modelCreations;
  } catch (error) {
    console.error("Failed to fetch model creations:", error);
    throw new Error("Failed to fetch model creations");
  }
};
