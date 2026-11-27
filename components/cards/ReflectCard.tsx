"use client";
import { useEffect, useRef } from "react";
import { PenLine } from "lucide-react";
import type { CardOf } from "@/lib/schema";

// Phase 1 stores drafts under a temporary key. Phase 5 moves answers into
// `reflections` in the main `learn-app:v1` store and shows them in the journal.
const DRAFTS_KEY = "learn-app:reflection-drafts";

function readDrafts(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(DRAFTS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function ReflectCard({ card, cardKey }: { card: CardOf<"reflect">; cardKey: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);

  // Uncontrolled textarea: fill it from storage after mount so server and client HTML match.
  useEffect(() => {
    if (ref.current) ref.current.value = readDrafts()[cardKey] ?? "";
  }, [cardKey]);

  const save = (text: string) => {
    const drafts = readDrafts();
    drafts[cardKey] = text;
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
  };

  return (
    <div className="flex flex-1 flex-col justify-center gap-5">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-(--accent)/12 text-(--accent)">
        <PenLine size={26} aria-hidden />
      </div>
      <div>
        <div className="mb-2 text-xs font-semibold tracking-wider text-(--accent) uppercase">Reflect</div>
        <h2 className="text-2xl font-bold tracking-tight text-balance">{card.prompt}</h2>
      </div>
      <textarea
        ref={ref}
        rows={4}
        onChange={(e) => save(e.target.value)}
        placeholder="A sentence or two…"
        aria-label={card.prompt}
        className="w-full resize-none rounded-2xl border-2 border-neutral-200 bg-white p-4 text-[16px] leading-relaxed outline-none focus:border-(--accent)"
      />
      <p className="text-xs text-neutral-400">Saved on this phone only.</p>
    </div>
  );
}
