// lib/prisma.ts
import { PrismaClient } from "@prisma/client";
import { ensureArray } from "./utils/prisma-helpers";

// Helper function to process model data
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function processModelData(model: any) {
  if (!model) return model;

  try {
    // Process array fields - handle both JSON strings and direct array fields
    const processed = {
      ...model,
      instructions: ensureArray(model.instructions),
      additionalResources: ensureArray(model.additionalResources),
      useCases: ensureArray(model.useCases)
    };
    
    return processed;
  } catch (err) {
    console.error("Error processing model data:", err);
    // If there's an error, return the original model but with empty arrays
    // for the problematic fields to prevent complete failure
    return {
      ...model,
      instructions: Array.isArray(model.instructions) ? model.instructions : [],
      additionalResources: Array.isArray(model.additionalResources) ? model.additionalResources : [],
      useCases: Array.isArray(model.useCases) ? model.useCases : []
    };
  }
}

// Create a custom Prisma client with middleware
const createPrismaClient = () => {
  const prisma = new PrismaClient({
    // Log queries only in development
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

  // Add middleware to handle array fields in Model
  prisma.$use(async (params, next) => {
    // Only proceed with middleware for Model-related operations
    if (params.model === 'Model') {
      try {
        const result = await next(params);
        
        // Handle findUnique, findFirst
        if (['findUnique', 'findFirst'].includes(params.action) && result) {
          return processModelData(result);
        }

        // Handle findMany
        if (params.action === 'findMany' && Array.isArray(result)) {
          return result.map(item => processModelData(item));
        }

        return result;
      } catch (error) {
        console.error(`Prisma middleware error for ${params.model}.${params.action}:`, error);
        
        // If it's a known array field inconsistency error, handle it gracefully
        if (error instanceof Error && 
            error.message.includes('Inconsistent column data: List field did not return an Array')) {
          console.warn('Handling array field inconsistency error by returning empty result');
          
          // Return empty array for findMany or null for single item queries
          if (params.action === 'findMany') {
            return [];
          } else {
            return null;
          }
        }
        
        // Otherwise rethrow the error
        throw error;
      }
    }
    
    // For non-Model operations, just proceed normally
    return next(params);
  });

  return prisma;
};

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma || createPrismaClient();

// If we're not in production, add the Prisma instance to the global object
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

// During Next.js build, avoid connection issues with missing database
export function getPrismaClient() {
  if (process.env.NEXT_PHASE === 'phase-production-build') {
    // Return a mock during build time
    return prisma;
  }
  return prisma;
}