import { GalleryCard } from "@/components/GalleryCard";
import { FilterableGallery } from "@/components/FilterableGallery";
import { prisma } from "@/lib/prisma";
import { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
    title: "Models",
};

const modelFilters = [
    { name: "Model Difficulty", key: "modelDifficulty", values: ["easy", "medium", "hard"] },
    { name: "Model Size", key: "modelSize", values: ["small", "medium", "large"] },
    { name: "Model Type", key: "modelType", values: ["text", "image", "audio"] },
];

interface ModelsPageProps {
    searchParams: { [key: string]: string | string[] | undefined };
}

export default async function Models({ searchParams }: ModelsPageProps) {

    const filterConditions: any = {};
    
    if (searchParams.modelDifficulty && typeof searchParams.modelDifficulty === "string") {
        filterConditions.modelDifficulty = searchParams.modelDifficulty;
    }
    
    if (searchParams.modelSize && typeof searchParams.modelSize === "string") {
        filterConditions.modelSize = searchParams.modelSize;
    }

    if (searchParams.modelType && typeof searchParams.modelType === "string") {
        filterConditions.modelType = searchParams.modelType;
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
                    url={`/models/${model.slug}`}
                    image={model.imageUrl || '/placeholder-model.png'}
                />
            ))}
        </FilterableGallery>
    );
}
