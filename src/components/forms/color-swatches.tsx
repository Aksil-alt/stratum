import { Check } from "lucide-react";
import { COLORS } from "@/lib/catalog";
import { cn } from "@/lib/utils";

type ColorSwatchesProps<T extends string> = {
  name: string;
  value: T;
  onChange: (value: T) => void;
  colorIds: ReadonlyArray<T>;
};

export function ColorSwatches<T extends string>({ name, value, onChange, colorIds }: ColorSwatchesProps<T>) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {colorIds.map((colorId) => {
        const color = COLORS.find((entry) => entry.id === colorId);
        const inputId = `${name}-${colorId}`;
        const checked = value === colorId;
        return (
          <label
            key={colorId}
            htmlFor={inputId}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-full border bg-background py-1.5 pr-3.5 pl-1.5 text-sm transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
              checked ? "border-primary bg-accent/50" : "hover:border-foreground/25",
            )}
          >
            <input
              type="radio"
              id={inputId}
              name={name}
              value={colorId}
              checked={checked}
              onChange={() => onChange(colorId)}
              className="sr-only"
            />
            <span
              className="flex size-6 items-center justify-center rounded-full ring-1 ring-black/10 ring-inset dark:ring-white/20"
              style={{ background: color?.hex ?? "conic-gradient(#d63a2f, #f2c230, #2f9e5a, #2f6fd6, #d63a2f)" }}
              aria-hidden="true"
            >
              {checked && <Check className="size-3.5 text-white mix-blend-difference" />}
            </span>
            {color?.label ?? "Indifférente"}
          </label>
        );
      })}
    </div>
  );
}
