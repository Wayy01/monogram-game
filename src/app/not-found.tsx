import { Emblem } from "@/components/logo";
import { ButtonLink } from "@/components/ui/button";
import { MapIcon } from "@/components/ui/icons";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <Emblem size={110} />
      <h1 className="sfx mt-4 text-5xl">LOST!?</h1>
      <p className="mt-3 max-w-sm text-ink-2">This page was never inked. The path back is still on the map.</p>
      <ButtonLink href="/map" className="mt-8" size="lg" variant="red">
        <MapIcon size={20} /> Return to the map
      </ButtonLink>
    </main>
  );
}
