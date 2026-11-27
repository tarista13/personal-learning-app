import type { CardOf } from "@/lib/schema";
import { TextCard } from "./TextCard";

export function IntroCard({ card }: { card: CardOf<"intro"> }) {
  return <TextCard headline={card.headline} body={card.body} visual={card.visual} large />;
}
