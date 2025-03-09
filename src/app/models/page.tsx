import { GalleryCard } from "@/components/GalleryCard";
import { FilterableGallery } from "@/components/FilterableGallery";
import { prisma } from "@/lib/prisma";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Models",
};

const modelFilters = [
    { name: "Model Difficulty", key: "modelDifficulty", values: ["easy", "medium", "hard"] },
    { name: "Model Size", key: "modelSize", values: ["small", "medium", "large"] },
    { name: "Model Type", key: "modelType", values: ["text", "image", "audio"] },
];

export default async function Models({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const filterConditions: Record<string, string> = {};
  const params = await searchParams;

  if (params.modelDifficulty && typeof params.modelDifficulty === "string") {
    filterConditions.modelDifficulty = params.modelDifficulty;
  }

  if (params.modelSize && typeof params.modelSize === "string") {
    filterConditions.modelSize = params.modelSize;
  }

  if (params.modelType && typeof params.modelType === "string") {
    filterConditions.modelType = params.modelType;
  }

  const models = await prisma.model.findMany({
    where: filterConditions,
    orderBy: {
        modelID: 'desc'
    }
  });

  return (
    <FilterableGallery title="All Models" filters={modelFilters}>
        {models.map((model) => (
            <GalleryCard
                key={model.modelID}
                id={model.modelID}
                title={model.title}
                summary={model.summary}
                slug={`/models/${model.slug}`}
                image={model.imageUrl || '/placeholder-model.png'}
            />
        ))}
    </FilterableGallery>
  );
}
