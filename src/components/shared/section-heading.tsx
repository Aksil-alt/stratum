import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: ReactNode;
  align?: "left" | "center";
  className?: string;
  as?: "h1" | "h2";
};

export function SectionHeading({ eyebrow, title, description, align = "center", className, as: Heading = "h2" }: SectionHeadingProps) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">{eyebrow}</p>
      <Heading className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</Heading>
      {description && <p className="mt-4 text-lg leading-relaxed text-pretty text-muted-foreground">{description}</p>}
    </div>
  );
}
