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

  console.log("getCreation downloadFilePath check:", {
    creationId: creation.creationID,
    title: creation.title,
    downloadFilePath: creation.downloadFilePath,
    downloadPathType: typeof creation.downloadFilePath,
    isEmptyString: creation.downloadFilePath === "",
  });

  // Fetch other creations made with the same model
  const relatedCreations = await prisma.modelCreation.findMany({
    where: {
      modelID: creation.modelID,
      creationID: {
        not: creation.creationID // Exclude the current creation
      }
    },
    take: 6, // Limit to 6 related creations
    orderBy: {
      timePosted: 'desc' // Get the most recent ones
    },
    select: {
      creationID: true,
      title: true,
      summary: true,
      imageUrl: true,
      slug: true
    }
  });

  return {
    ...creation,
    relatedCreations
  };
}
