"use client";

import { Layers } from "lucide-react";
import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const HeroPrinter = dynamic(() => import("@/components/home/hero-printer").then((mod) => mod.HeroPrinter), {
  ssr: false,
  loading: () => <Skeleton className="size-full rounded-none" />,
});

export function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-lg overflow-hidden rounded-3xl border bg-gradient-to-br from-accent via-background to-muted shadow-xl">
      <HeroPrinter />
      <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-xl border bg-background/85 px-4 py-3 text-sm backdrop-blur">
        <span className="flex items-center gap-2 font-medium">
          <Layers className="size-4 text-primary" aria-hidden="true" />
          Vase ondulé · PLA
        </span>
        <span className="text-muted-foreground">Couches de 0,2 mm</span>
      </div>
    </div>
  );
}
