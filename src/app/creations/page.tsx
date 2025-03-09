import { GalleryCard } from "@/components/GalleryCard";
import { FilterableGallery } from "@/components/FilterableGallery";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

const creationFilters = [
    { name: "Popularity", key: "popularity", values: ["Most Liked", "Recently Added"] },
];

interface CreationsPageProps {
    searchParams: { [key: string]: string | string[] | undefined };
}

export default async function Creations({ searchParams }: CreationsPageProps) {
    const filterConditions: Record<string, string> = {};

    if (searchParams.category && typeof searchParams.category === "string") {
        filterConditions.category = searchParams.category;
    } 

    let orderByCondition: Prisma.ModelCreationOrderByWithRelationInput = { creationID: Prisma.SortOrder.desc };
    if (searchParams.popularity === "Most Liked") {
        orderByCondition = { numberOfUpvote: Prisma.SortOrder.desc };
    }

    const creations = await prisma.modelCreation.findMany({
        where: filterConditions,
        orderBy: orderByCondition,
        select: {
            creationID: true,
            title: true,
            summary: true,
            imageUrl: true,
            slug: true
        }
    });

    return (
        <FilterableGallery title="Community Creations" filters={creationFilters}>
            {creations.map((creation) => (
                <GalleryCard
                    key={creation.creationID}
                    id={creation.creationID}
                    title={creation.title}
                    summary={creation.summary}
                    slug={`/creations/${creation.slug}`}
                    image={creation.imageUrl || "/placeholder-creation.png"}
                />
            ))}
        </FilterableGallery>
    );
}
