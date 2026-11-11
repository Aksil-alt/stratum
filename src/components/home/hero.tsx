import { ArrowRight, FileBox, PenTool, ShieldCheck, Timer, Truck } from "lucide-react";
import Link from "next/link";
import { HeroVisual } from "@/components/home/hero-visual";
import { FadeIn } from "@/components/shared/fade-in";

const paths = [
  {
    href: "/upload",
    icon: FileBox,
    title: "J'ai mon fichier 3D",
    description: "STL, OBJ, 3MF, STEP… Aperçu 3D et estimation de prix immédiate.",
    primary: true,
  },
  {
    href: "/demande",
    icon: PenTool,
    title: "Je veux que vous le créiez",
    description: "Décrivez votre idée, joignez des images : nous modélisons pour vous.",
    primary: false,
  },
] as const;

const guarantees = [
  { icon: Timer, label: "Devis définitif sous 24 h" },
  { icon: Truck, label: "Express expédié en 48 h" },
  { icon: ShieldCheck, label: "Contrôle qualité manuel" },
] as const;

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_at_top_left,black_20%,transparent_70%)]"
        aria-hidden="true"
      />
      <div className="container-page relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-24">
        <FadeIn>
          <p className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
            <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
            Atelier ouvert · fabrication à Lyon
          </p>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Vos idées, imprimées <span className="text-primary">couche par couche</span>.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground">
            Impression 3D professionnelle en PLA, PETG, ABS, TPU, résine et nylon. Envoyez votre fichier ou confiez-nous la
            modélisation : nous nous occupons du reste.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {paths.map((path) => (
              <Link
                key={path.href}
                href={path.href}
                className={
                  path.primary
                    ? "group flex flex-col gap-3 rounded-2xl bg-primary p-5 text-primary-foreground shadow-lg shadow-primary/20 transition-transform hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:outline-none"
                    : "group flex flex-col gap-3 rounded-2xl border bg-card p-5 shadow-sm transition-transform hover:-translate-y-0.5 hover:border-primary/40 focus-visible:ring-4 focus-visible:ring-ring/50 focus-visible:outline-none"
                }
              >
                <path.icon className="size-7" aria-hidden="true" />
                <span className="flex items-center justify-between gap-2 text-lg font-semibold">
                  {path.title}
                  <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
                <span className={path.primary ? "text-sm text-primary-foreground/80" : "text-sm text-muted-foreground"}>
                  {path.description}
                </span>
              </Link>
            ))}
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
            {guarantees.map((item) => (
              <li key={item.label} className="flex items-center gap-2">
                <item.icon className="size-4 text-primary" aria-hidden="true" />
                {item.label}
              </li>
            ))}
          </ul>
        </FadeIn>

        <FadeIn delay={0.15}>
          <HeroVisual />
        </FadeIn>
      </div>
    </section>
  );
}
