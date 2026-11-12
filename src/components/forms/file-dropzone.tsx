"use client";

import { UploadCloud } from "lucide-react";
import { useId, useRef, useState, type DragEvent } from "react";
import { Button } from "@/components/ui/button";
import { acceptAttributeFor, type FileKind } from "@/lib/files";
import { cn } from "@/lib/utils";

type FileDropzoneProps = {
  kind: FileKind;
  multiple?: boolean;
  disabled?: boolean;
  title: string;
  hint: string;
  buttonLabel: string;
  onFiles: (files: File[]) => void;
  size?: "default" | "compact";
};

export function FileDropzone({ kind, multiple = false, disabled = false, title, hint, buttonLabel, onFiles, size = "default" }: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const hintId = useId();

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    if (disabled) return;
    const files = Array.from(event.dataTransfer.files);
    if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1));
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={handleDrop}
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed text-center transition-colors",
        size === "default" ? "gap-4 px-6 py-14 sm:py-20" : "gap-3 px-4 py-8",
        dragging ? "border-primary bg-accent/60" : "border-border bg-muted/30",
        disabled && "opacity-60",
      )}
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-2xl bg-accent text-accent-foreground transition-transform",
          size === "default" ? "size-16" : "size-11",
          dragging && "scale-110",
        )}
      >
        <UploadCloud className={size === "default" ? "size-8" : "size-5"} aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className={cn("font-semibold", size === "default" ? "text-lg" : "text-sm")}>{title}</p>
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      </div>
      <Button
        type="button"
        variant={size === "default" ? "default" : "outline"}
        className={size === "default" ? "h-11 px-6 text-base" : "h-9 px-4"}
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        aria-describedby={hintId}
      >
        {buttonLabel}
      </Button>
      <input
        ref={inputRef}
        type="file"
        className="sr-only"
        tabIndex={-1}
        accept={acceptAttributeFor(kind)}
        multiple={multiple}
        disabled={disabled}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          if (files.length > 0) onFiles(files);
          event.target.value = "";
        }}
      />
    </div>
  );
}
