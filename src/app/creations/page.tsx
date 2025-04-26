import { GalleryCard } from "@/components/GalleryCard";
import { FilterableGallery } from "@/components/FilterableGallery";
import { prisma } from "@/lib/prisma";
import { Prisma , InteractionType } from "@prisma/client";

const creationFilters = [
    { name: "Popularity", key: "popularity", values: ["All", "Most Liked", "Recently Added"] },
];

interface CreationsPageProps {
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function getOrderByCondition(popularity?: string): Prisma.ModelCreationOrderByWithRelationInput[] {
    if (popularity === "Most Liked") {
        return [
            {
                upvotes: {
                    _count: "desc"
                }
            },
            { timePosted: "desc" }
        ];
    } else if (popularity === "Recently Added") {
        return [{ timePosted: "desc" }];
    }
    
    // Default sorting by creation ID (newest first)
    return [{ creationID: "desc" }];
}


export default async function Creations({ searchParams }: CreationsPageProps) {
    const params = await searchParams;
    const filterConditions: Prisma.ModelCreationWhereInput = {};

    if (params.modelType && typeof params.modelType === "string") {
        filterConditions.model = {
          modelType: params.modelType as InteractionType,
        };
      }

    const creations = await prisma.modelCreation.findMany({
        where: filterConditions,
        orderBy: getOrderByCondition(params.popularity as string),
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
                    slug={creation.slug}
                    image={creation.imageUrl || "/placeholder-creation.png"}
                />
            ))}
        </FilterableGallery>
    );
}
