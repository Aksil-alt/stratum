import { cn } from "@/lib/utils";

const MAX_RATING = 5;

export function RatingDots({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="flex gap-1" role="img" aria-label={`${label} : ${value} sur ${MAX_RATING}`}>
        {Array.from({ length: MAX_RATING }, (_, index) => (
          <span key={index} className={cn("h-1.5 w-4 rounded-full", index < value ? "bg-primary" : "bg-muted-foreground/20")} />
        ))}
      </span>
    </div>
  );
}
