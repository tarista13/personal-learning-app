import Link from "next/link";
import { Compass } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";

// Placeholder Today screen. Phase 3 adds the streak, the daily goal ring, Continue and Discover.
export default function TodayPage() {
  return (
    <>
      <PageHeader title="Today" subtitle="One short lesson instead of scrolling." />
      <Link
        href="/explore"
        className="flex items-center gap-4 rounded-3xl bg-neutral-900 p-5 text-white active:scale-[0.99]"
      >
        <span className="flex size-12 items-center justify-center rounded-2xl bg-white/15">
          <Compass size={24} aria-hidden />
        </span>
        <span>
          <span className="block text-lg font-semibold">Find a lesson</span>
          <span className="block text-sm text-white/70">Browse the seven topics</span>
        </span>
      </Link>
    </>
  );
}
