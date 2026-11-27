import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ReviewScreen } from "@/components/progress/ReviewScreen";

export const metadata: Metadata = { title: "Review" };

export default function ReviewPage() {
  return (
    <>
      <PageHeader title="Review" subtitle="Bring back what you've learned, a little further apart each time." />
      <ReviewScreen />
    </>
  );
}
