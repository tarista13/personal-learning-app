import type { CardOf } from "@/lib/schema";
import { TextCard } from "./TextCard";

export function ExampleCard({ card }: { card: CardOf<"example"> }) {
  return <TextCard label="Real-world example" headline={card.headline} body={card.body} visual={card.visual} />;
}
