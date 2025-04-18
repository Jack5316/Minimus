"use server";

import { prisma } from "@/lib/prisma";

export async function getModel(slug: string) {
  const model = await prisma.model.findUnique({
    where: { slug },
    include: {
      user: true,
      license: true,
      modelComments: {
        include: {
          user: true,
        },
      },
      modelCreations: {
        include: {
          user: true,
        },
      },
      tags: true,
      upvotes: true,
      downvotes: true,
    },
  });

  if (!model) {
    return null;
  }

  return model;
}