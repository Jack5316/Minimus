"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

export function FilterableGallery({ title, filters = [], children }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [selectedFilters, setSelectedFilters] = useState(() => {
        const initialFilters = {};
        if (filters && filters.length > 0) {
            filters.forEach((filter) => {
                const value = searchParams.get(filter.key);
                if (value) {
                    initialFilters[filter.key] = value;
                }
            });
        }
        return initialFilters;
    });

   
    const handleFilterChange = (key, value) => {
        const newFilters = { ...selectedFilters, [key]: value };

       
        const params = new URLSearchParams();
        Object.entries(newFilters).forEach(([k, v]) => {
            if (v) params.set(k, v);
        });

        router.push(`?${params.toString()}`);
    };

    return (
        <section className="py-32">
            <div className="container">
                <div className="mb-8 md:mb-10 lg:mb-12">
                    <h2 className="mb-6 w-full text-4xl font-medium md:mb-14 md:text-5xl lg:mb-16 lg:text-6xl">
                        {title}
                    </h2>
                </div>

                {filters && filters.length > 0 && (
                    <div className="mb-10 flex flex-wrap items-center gap-x-4 gap-y-3 lg:gap-x-3">
                        {filters.map((filter) => (
                            <div key={filter.key} className="shrink-0 md:w-52 lg:w-56">
                                <Select onValueChange={(value) => handleFilterChange(filter.key, value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder={filter.name} />
                                    </SelectTrigger>
                                    <SelectContent>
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
                )}

             
                <div className="grid gap-4 md:grid-cols-2 lg:gap-6 2xl:grid-cols-3">
                    {children}
                </div>
            </div>
        </section>
    );
}