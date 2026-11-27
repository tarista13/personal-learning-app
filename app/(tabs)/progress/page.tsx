import type { Metadata } from "next";
import { getReflectPrompts } from "@/lib/content";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProgressScreen } from "@/components/progress/ProgressScreen";

export const metadata: Metadata = { title: "Progress" };

export default function ProgressPage() {
  return (
    <>
      <PageHeader title="Progress" />
      <ProgressScreen prompts={getReflectPrompts()} />
    </>
  );
}
