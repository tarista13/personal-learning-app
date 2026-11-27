import type { Visual as VisualT } from "@/lib/schema";
import { IconVisual } from "./IconVisual";
import { StatVisual } from "./StatVisual";
import { StepsVisual } from "./StepsVisual";
import { CompareVisual } from "./CompareVisual";
import { DiagramVisual } from "./DiagramVisual";
import { PlaceholderVisual } from "./PlaceholderVisual";

export function Visual({ visual }: { visual: VisualT }) {
  switch (visual.kind) {
    case "icon":
      return <IconVisual visual={visual} />;
    case "stat":
      return <StatVisual visual={visual} />;
    case "steps":
      return <StepsVisual visual={visual} />;
    case "compare":
      return <CompareVisual visual={visual} />;
    case "diagram":
      return <DiagramVisual visual={visual} />;
    default:
      // bars, timeline, quote: Phase 5
      return <PlaceholderVisual visual={visual} />;
  }
}
