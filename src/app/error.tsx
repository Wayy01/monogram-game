"use client";

import { Button } from "@/components/ui/button";
import { RetryIcon } from "@/components/ui/icons";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <h1 className="sfx text-5xl">SPLAT!</h1>
      <p className="mt-3 max-w-sm text-ink-2">Something smudged while inking this page.</p>
      <Button className="mt-8" size="lg" variant="red" onClick={reset}>
        <RetryIcon size={20} /> Try again
      </Button>
    </main>
  );
}
