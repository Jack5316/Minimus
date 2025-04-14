"use server";

import { prisma } from "@/lib/prisma";

export async function getCreation(slug: string) {
  const creation = await prisma.modelCreation.findUnique({
    where: { slug },
    include: {
      model: true,
      user: true,
      license: true,
      comments: {
        include: {
          user: true
        }
      },
      files: true,
      tags: true,
      upvotes: true,
      downvotes: true,
    },
  });

  if (!creation) {
    return null;
  }

  return creation;
}