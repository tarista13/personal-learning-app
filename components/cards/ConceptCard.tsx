import type { CardOf } from "@/lib/schema";
import { TextCard } from "./TextCard";

export function ConceptCard({ card }: { card: CardOf<"concept"> }) {
  return <TextCard headline={card.headline} body={card.body} visual={card.visual} />;
}
