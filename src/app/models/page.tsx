import { GalleryCard } from "@/components/GalleryCard";
import { FilterableGallery } from "@/components/FilterableGallery";
import { prisma } from "@/lib/prisma";
import { Prisma, DifficultyType, SizeType, InteractionType } from "@prisma/client";
import { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Models",
};

const modelFilters = [
    { name: "Model Difficulty", key: "modelDifficulty", values: ["All", "easy", "medium", "hard"] },
    { name: "Model Size", key: "modelSize", values: ["All", "small", "medium", "large"] },
    { name: "Model Type", key: "modelType", values: ["All", "text", "image", "audio"] },
];

export default async function Models({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const filterConditions: Prisma.ModelWhereInput = {};
  const params = await searchParams;

  if (params.modelDifficulty && typeof params.modelDifficulty === "string") {
    filterConditions.modelDifficulty = params.modelDifficulty as DifficultyType;
  }

  if (params.modelSize && typeof params.modelSize === "string") {
    filterConditions.modelSize = params.modelSize as SizeType;
  }

  if (params.modelType && typeof params.modelType === "string") {
    filterConditions.modelType = params.modelType as InteractionType;
  }

  const models = await prisma.model.findMany({
    where: filterConditions,
    orderBy: {
        modelID: 'desc'
    }
  });

  return (
    <FilterableGallery
      title="All Models"
      filters={modelFilters}
      action={
        <Button asChild>
          <Link href="/models/upload">
            <Plus className="mr-2 h-4 w-4" />
            Upload Model
          </Link>
        </Button>
      }
    >
        {models.map((model) => (
            <GalleryCard
                key={model.modelID}
                id={model.modelID}
                title={model.title}
                summary={model.summary}
                slug={model.slug}
                image={model.imageUrl || '/placeholder-model.png'}
                type="model"
            />
        ))}
    </FilterableGallery>
  );
}
