import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8", className)}>
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path d="M8 21.5 16 25l8-3.5" className="stroke-primary-foreground" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 16.5 16 20l8-3.5" className="stroke-primary-foreground/80" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 7 8 10.5 16 14l8-3.5L16 7Z" className="fill-highlight" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5 font-semibold tracking-tight", className)}>
      <LogoMark />
      <span className="text-lg">{siteConfig.name}</span>
    </Link>
  );
}
