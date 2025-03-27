// lib/prisma.ts
import { PrismaClient } from "@prisma/client";

const globalForPrisma = global as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma || 
  new PrismaClient({
    // Log queries only in development
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  });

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