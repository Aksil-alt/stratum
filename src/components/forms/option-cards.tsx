import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type OptionCard<T extends string> = {
  id: T;
  label: string;
  description?: string;
  aside?: ReactNode;
  disabled?: boolean;
};

type OptionCardsProps<T extends string> = {
  name: string;
  value: T;
  onChange: (value: T) => void;
  options: ReadonlyArray<OptionCard<T>>;
  className?: string;
};

export function OptionCards<T extends string>({ name, value, onChange, options, className }: OptionCardsProps<T>) {
  return (
    <div className={cn("grid gap-2.5", className)}>
      {options.map((option) => {
        const inputId = `${name}-${option.id}`;
        const checked = option.id === value;
        return (
          <label
            key={option.id}
            htmlFor={inputId}
            className={cn(
              "relative flex cursor-pointer flex-col gap-1 rounded-xl border bg-background p-3.5 transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
              checked ? "border-primary bg-accent/50" : "hover:border-foreground/25",
              option.disabled && "cursor-not-allowed opacity-50",
            )}
          >
            <input
              type="radio"
              id={inputId}
              name={name}
              value={option.id}
              checked={checked}
              disabled={option.disabled}
              onChange={() => onChange(option.id)}
              className="sr-only"
            />
            <span className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium">{option.label}</span>
              {option.aside}
            </span>
            {option.description && <span className="text-xs leading-snug text-muted-foreground">{option.description}</span>}
            <span
              className={cn(
                "absolute top-3.5 right-3.5 size-2 rounded-full",
                checked ? "bg-primary" : "bg-transparent",
                option.aside && "hidden",
              )}
              aria-hidden="true"
            />
          </label>
        );
      })}
    </div>
  );
}
