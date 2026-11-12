import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
import { ApiRequestError, errorMessage } from "@/lib/client/api";

export function reportSubmitError<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>): void {
  if (error instanceof ApiRequestError) {
    for (const [field, messages] of Object.entries(error.fieldErrors)) {
      if (messages[0]) setError(field as Path<T>, { type: "server", message: messages[0] });
    }
  }
  toast.error("La demande n'a pas pu être envoyée", { description: errorMessage(error) });
}
