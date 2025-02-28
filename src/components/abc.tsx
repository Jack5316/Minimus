"use client"; // 让组件支持 useState
import FilterableGallery from "@/components/FilterableGallery";
import { useState } from "react";
import GalleryCard from "@/components/GalleryCard";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

export default function FilterableGallery({ title, models }) {
    const [selectedFilters, setSelectedFilters] = useState({
        modelDifficulty: "",
        modelSize: "",
        modelType: "",
    });

    const handleFilterChange = (key, value) => {
        setSelectedFilters((prev) => ({
            ...prev,
            [key]: value === "None" ? "" : value,
        }));
    };

    const filteredModels = models.filter((model) => {
        return (
            (!selectedFilters.modelDifficulty || model.modelDifficulty === selectedFilters.modelDifficulty) &&
            (!selectedFilters.modelSize || model.modelSize === selectedFilters.modelSize) &&
            (!selectedFilters.modelType || model.modelType === selectedFilters.modelType)
        );
    });

    const filters = [
        { name: "Difficulty", key: "modelDifficulty", values: ["Easy", "Medium", "Hard"] },
        { name: "Size", key: "modelSize", values: ["Small", "Medium", "Large"] },
        { name: "Type", key: "modelType", values: ["Classification", "Regression", "GAN", "Transformer"] }
    ];

    return (
        <section className="py-32">
            <div className="container">
                <h2 className="mb-6 w-full text-4xl font-medium text-center">{title}</h2>

                <div className="mb-6 flex flex-wrap items-center justify-center w-full gap-x-4 gap-y-3 lg:gap-x-3">
                    {filters.map((filter) => (
                        <div key={filter.name} className="shrink-0 md:w-52 lg:w-56">
                            <Select onValueChange={(value) => handleFilterChange(filter.key, value)}>
                                <SelectTrigger>
                                    <SelectValue placeholder={filter.name} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="None">None</SelectItem>
                                    {filter.values.map((value) => (
                                        <SelectItem key={value} value={value}>
                                            {value}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    ))}
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:gap-6 2xl:grid-cols-3">
                    {filteredModels.map((model) => (
                        <GalleryCard
                            key={model.modelID}
                            id={model.modelID}
                            title={model.title}
                            summary={model.summary}
                            url={`/models/${model.slug}`}
                            image={model.imageUrl || "/placeholder-model.png"}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}
