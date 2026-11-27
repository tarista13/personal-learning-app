import type { Visual as VisualT } from "@/lib/schema";
import { Visual } from "../visuals/Visual";

/** Shared layout for intro, concept, example and deeper cards: visual on top, then headline and body. */
export function TextCard({
  label,
  headline,
  body,
  visual,
  large = false,
}: {
  label?: string;
  headline: string;
  body: string;
  visual?: VisualT;
  large?: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col justify-center gap-8">
      {visual && <Visual visual={visual} />}
      <div>
        {label && (
          <div className="mb-2 text-xs font-semibold tracking-wider text-(--accent) uppercase">{label}</div>
        )}
        <h2 className={`font-bold tracking-tight text-balance ${large ? "text-3xl" : "text-2xl"}`}>{headline}</h2>
        <p className="mt-3 text-[17px] leading-relaxed text-pretty text-neutral-600">{body}</p>
      </div>
    </div>
  );
}
