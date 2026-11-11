"use client";

import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { GALLERY_CATEGORIES, type GalleryCategoryId, type GalleryItem } from "@/lib/gallery";
import { cn } from "@/lib/utils";

const ShowcaseView = dynamic(() => import("@/components/showcase/showcase-scene").then((mod) => mod.ShowcaseView), {
  ssr: false,
  loading: () => <Skeleton className="size-full rounded-none" />,
});

const ShowcaseCanvas = dynamic(() => import("@/components/showcase/showcase-scene").then((mod) => mod.ShowcaseCanvas), {
  ssr: false,
});

type GalleryGridProps = {
  items: GalleryItem[];
  filterable?: boolean;
};

export function GalleryGrid({ items, filterable = false }: GalleryGridProps) {
  const [category, setCategory] = useState<GalleryCategoryId | "all">("all");
  const visibleItems = category === "all" ? items : items.filter((item) => item.category === category);
  const filters = [{ id: "all" as const, label: "Tout" }, ...GALLERY_CATEGORIES];

  return (
    <div>
      {filterable && (
        <div role="group" aria-label="Filtrer par catégorie" className="mb-8 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              onClick={() => setCategory(filter.id)}
              aria-pressed={category === filter.id}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
                category === filter.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : "bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
      )}

      <motion.ul layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visibleItems.map((item) => (
            <motion.li
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden rounded-2xl border bg-card"
            >
              <div className="relative aspect-[4/3] bg-gradient-to-br from-muted via-background to-accent/60 bg-grid">
                <ShowcaseView model={item.model} color={item.color} className="absolute inset-0" />
                <Badge variant="secondary" className="absolute top-3 left-3 bg-background/85 backdrop-blur">
                  {GALLERY_CATEGORIES.find((entry) => entry.id === item.category)?.label}
                </Badge>
              </div>
              <div className="space-y-2 p-5">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                <dl className="flex flex-wrap gap-x-4 gap-y-1 pt-2 text-xs text-muted-foreground">
                  <div className="flex gap-1">
                    <dt className="sr-only">Matériau</dt>
                    <dd className="font-medium text-foreground">{item.material}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt>Finition :</dt>
                    <dd>{item.finish}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt className="sr-only">Dimensions</dt>
                    <dd>{item.size}</dd>
                  </div>
                </dl>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      <ShowcaseCanvas />
    </div>
  );
}
