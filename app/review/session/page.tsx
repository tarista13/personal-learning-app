import type { Metadata } from "next";
import { getReviewables } from "@/lib/content";
import { ReviewPlayer } from "@/components/player/ReviewPlayer";

export const metadata: Metadata = { title: "Review" };

// Full screen like the lesson player (outside the tab bar group). Which cards are due is only
// known on the phone, so every reviewable card is sent and the player picks the due ones.
export default function ReviewSessionPage() {
  return <ReviewPlayer reviewables={getReviewables()} />;
}
