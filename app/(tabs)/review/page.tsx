import type { Metadata } from "next";
import { RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Review" };

// The review queue arrives in Phase 5.
export default function ReviewPage() {
  return (
    <>
      <PageHeader title="Review" subtitle="Quiz questions you missed come back here, spaced out over days." />
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-neutral-100 p-8 text-center text-neutral-500">
        <RotateCcw size={32} aria-hidden />
        Nothing to review yet.
      </div>
    </>
  );
}
