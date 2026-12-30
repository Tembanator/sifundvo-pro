"use client";

import { useState, useTransition } from "react";
import { deleteSchoolTermAction } from "@/app/actions/terms";

type TermDeleteButtonProps = {
  termId: string;
  termName?: string;
  onError?: (message: string) => void;
};

export function TermDeleteButton({
  termId,
  termName,
  onError,
}: TermDeleteButtonProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isDeleting = isPending && deletingId === termId;

  function handleDelete() {
    setDeletingId(termId);
    startTransition(async () => {
      try {
        const res = await deleteSchoolTermAction(termId);
        if (!res.ok) {
          const message =
            res.error ??
            `Failed to delete ${termName ? `"${termName}"` : "term"}.`;
          onError?.(message);
          console.error(message);
        }
      } finally {
        setDeletingId(null);
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      aria-busy={isDeleting}
      className="inline-flex items-center justify-center rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {isDeleting ? "Deleting..." : "Delete"}
    </button>
  );
}
