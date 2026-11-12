import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type QuantityInputProps = {
  id: string;
  value: number;
  onChange: (value: number) => void;
  onBlur: () => void;
  invalid: boolean;
  describedBy?: string;
  max?: number;
};

export function QuantityInput({ id, value, onChange, onBlur, invalid, describedBy, max = 1000 }: QuantityInputProps) {
  const current = Number.isFinite(value) ? value : 1;

  return (
    <div className="flex w-40 items-center gap-1.5">
      <Button
        type="button"
        variant="outline"
        size="icon-lg"
        onClick={() => onChange(Math.max(1, current - 1))}
        disabled={current <= 1}
        aria-label="Diminuer la quantité"
      >
        <Minus />
      </Button>
      <Input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        step={1}
        value={Number.isFinite(value) ? value : ""}
        onChange={(event) => onChange(event.target.value === "" ? Number.NaN : Number(event.target.value))}
        onBlur={onBlur}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="h-9 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <Button
        type="button"
        variant="outline"
        size="icon-lg"
        onClick={() => onChange(Math.min(max, current + 1))}
        disabled={current >= max}
        aria-label="Augmenter la quantité"
      >
        <Plus />
      </Button>
    </div>
  );
}
