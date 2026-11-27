import type { Metadata } from "next";
import { BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Progress" };

// Streaks and minutes arrive in Phase 3; the journal, settings and backup in Phase 5.
export default function ProgressPage() {
  return (
    <>
      <PageHeader title="Progress" subtitle="Your streak, minutes, finished lessons and reflections." />
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-neutral-100 p-8 text-center text-neutral-500">
        <BarChart3 size={32} aria-hidden />
        Finish a lesson to start tracking.
      </div>
    </>
  );
}
