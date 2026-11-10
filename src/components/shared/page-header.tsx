import type { ReactNode } from "react";
import { SectionHeading } from "@/components/shared/section-heading";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description: ReactNode;
};

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b">
      <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" aria-hidden="true" />
      <div className="container-page relative py-14 sm:py-20">
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} description={description} align="left" />
      </div>
    </section>
  );
}
