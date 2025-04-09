"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

interface Filter {
  name: string;
  key: string;
  values: string[];
}

interface FilterableGalleryProps {
    title: string;
    filters: Filter[];
    children: React.ReactNode;
    action?: React.ReactNode;
}

export function FilterableGallery({ title, filters, children, action }: FilterableGalleryProps) {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [selectedFilters] = useState(() => {
        const initialFilters: Record<string, string> = {};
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


    const handleFilterChange = (key: string, value: string) => {
        const newFilters = { ...selectedFilters };
        if (value === "All") {
            delete newFilters[key];
        } else {
            newFilters[key] = value;
        }
        const params = new URLSearchParams();
        Object.entries(newFilters).forEach(([k, v]) => {
            if (v) params.set(k, v);
        });
        router.push(`?${params.toString()}`);
    };

    // Determine if we're on the creations page
    const isCreationsPage = pathname.includes('/creations');

    return (
        <section className="py-32">
            <div className="container">
                <div className="mb-8 md:mb-10 lg:mb-12 flex justify-between items-center">
                    <h2 className="w-full text-4xl font-medium md:text-5xl lg:text-6xl">
                        {title}
                    </h2>
                    {isCreationsPage && (
                        <Button asChild className="shrink-0">
                            <Link href="/creations/upload">
                                <Plus className="mr-2 h-4 w-4" />
                                Share Your Creation
                            </Link>
                        </Button>
                    )}
                    {action && <div className="mt-4 sm:mt-0">{action}</div>}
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
