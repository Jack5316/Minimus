// lib/services/modelServices.tsx
import { prisma } from "@/lib/prisma"; 

export const getAllModels = async () => {
  try {
    const models = await prisma.model.findMany();
    return models;
  } catch (error) {
    console.error("Failed to fetch models:", error);
    throw new Error("Failed to fetch models");
  }
};
