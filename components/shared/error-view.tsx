"use client";

import { startTransition, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RotateCcw, TriangleAlert } from "lucide-react";

interface ErrorViewProps {
  error: Error & { digest?: string };
  reset: () => void;
  className?: string; 
  homeLabel?: string;
}

export default function ErrorView({
  error,
  reset,
  className = "",
  homeLabel = "Go to dashboard",
}: ErrorViewProps) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
  }, [error]);

  function retry() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <div className={`flex items-center justify-center p-6 ${className}`}>
      <div className="max-w-md space-y-4 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <TriangleAlert className="size-7" />
        </div>

        <h2 className="text-xl font-semibold text-foreground">
          Something went wrong
        </h2>
        <p className="text-sm text-muted-foreground">
          We hit an unexpected problem loading this page. You can try again, or
          head back to the dashboard.
        </p>

        {error.digest && (
          <p className="font-mono text-xs text-muted-foreground">
            Error ID: {error.digest}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={retry}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <RotateCcw className="size-4" />
            Try again
          </button>

          <Link
            href="/"
            className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {homeLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}