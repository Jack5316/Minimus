import { GalleryCard } from "@/components/GalleryCard";
import { FilterableGallery } from "@/components/FilterableGallery";
import { prisma } from "@/lib/prisma";

const creationFilters = [
    { name: "Popularity", key: "popularity", values: ["Most Liked", "Recently Added"] },
];

interface CreationsPageProps {
    searchParams: { [key: string]: string | string[] | undefined };
}

export default async function Creations({ searchParams }: CreationsPageProps) {
    const filterConditions: any = {};

 
    if (searchParams.category && typeof searchParams.category === "string") {
        filterConditions.category = searchParams.category;
    }

 
    let orderByCondition = { creationID: 'desc' }; 
    if (searchParams.popularity === "Most Liked") {
        orderByCondition = { numberOfUpvote: 'desc' };
    }

   
    const creations = await prisma.modelCreation.findMany({
        where: filterConditions,
        orderBy: orderByCondition,
    });

    return (
        <FilterableGallery title="Community Creations" filters={creationFilters}>
            {creations.map((creation) => (
                <GalleryCard
                    key={creation.creationID}
                    id={creation.creationID}
                    title={creation.title}
                    summary={creation.summary}
                    url={`/creations/${creation.creationID}`}
                    image={creation.imageUrl || "/placeholder-creation.png"}

                />
            ))}
        </FilterableGallery>
    );
}
