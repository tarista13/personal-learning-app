"use client";
import { motion } from "motion/react";
import { useId } from "react";
import { LucideIcon } from "../LucideIcon";
import type { VisualOf } from "@/lib/schema";

type Diagram = VisualOf<"diagram">;

const W = 320; // viewBox width; the SVG scales to the card width
const ROW_H = 92;
const NODE_H = 58;
const PAD_Y = 8;

/**
 * Lays nodes out in rows by their depth from the root nodes (nodes with no incoming edges),
 * so a flow like users → load balancer → servers reads top to bottom.
 */
function layout(d: Diagram) {
  const incoming = new Map(d.nodes.map((n) => [n.id, 0]));
  const out = new Map<string, string[]>(d.nodes.map((n) => [n.id, []]));
  for (const [a, b] of d.edges) {
    incoming.set(b, (incoming.get(b) ?? 0) + 1);
    out.get(a)?.push(b);
  }

  const depth = new Map<string, number>();
  let roots = d.nodes.filter((n) => incoming.get(n.id) === 0).map((n) => n.id);
  if (roots.length === 0) roots = [d.nodes[0].id]; // a pure cycle: start anywhere
  const queue = roots.map((id) => (depth.set(id, 0), id));
  while (queue.length) {
    const id = queue.shift()!;
    for (const next of out.get(id) ?? []) {
      if (!depth.has(next)) {
        depth.set(next, depth.get(id)! + 1);
        queue.push(next);
      }
    }
  }
  // Nodes not reached from a root (disconnected) go on the first row.
  for (const n of d.nodes) if (!depth.has(n.id)) depth.set(n.id, 0);

  const rows: string[][] = [];
  for (const n of d.nodes) (rows[depth.get(n.id)!] ??= []).push(n.id);

  const pos = new Map<string, { x: number; y: number; w: number; row: number }>();
  rows.forEach((ids, r) => {
    const slot = W / ids.length;
    const w = Math.min(110, slot - 10);
    ids.forEach((id, i) => pos.set(id, { x: slot * (i + 0.5), y: PAD_Y + r * ROW_H + NODE_H / 2, w, row: r }));
  });

  return { pos, height: PAD_Y * 2 + (rows.length - 1) * ROW_H + NODE_H };
}

export function DiagramVisual({ visual }: { visual: Diagram }) {
  const { pos, height } = layout(visual);
  const markerId = useId().replace(/:/g, "");

  return (
    <svg
      viewBox={`0 0 ${W} ${height}`}
      className="mx-auto w-full max-w-sm overflow-visible"
      role="img"
      aria-label={`Diagram: ${visual.nodes.map((n) => n.label).join(", ")}`}
    >
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" className="fill-neutral-400" />
        </marker>
      </defs>

      {visual.edges.map(([a, b], i) => {
        const p = pos.get(a)!;
        const q = pos.get(b)!;
        const down = q.y >= p.y;
        const sameRow = p.row === q.row;
        const x1 = sameRow ? p.x + (q.x > p.x ? p.w / 2 : -p.w / 2) : p.x;
        const y1 = sameRow ? p.y : p.y + (down ? NODE_H / 2 : -NODE_H / 2);
        const x2 = sameRow ? q.x + (q.x > p.x ? -q.w / 2 : q.w / 2) : q.x;
        const y2 = sameRow ? q.y : q.y + (down ? -NODE_H / 2 - 3 : NODE_H / 2 + 3);
        return (
          <motion.line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className="stroke-neutral-400"
            strokeWidth={1.5}
            strokeLinecap="round"
            markerEnd={`url(#${markerId})`}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ delay: 0.25 + p.row * 0.25, duration: 0.4, ease: "easeOut" }}
          />
        );
      })}

      {visual.nodes.map((n) => {
        const p = pos.get(n.id)!;
        return (
          <motion.g
            key={n.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + p.row * 0.25, type: "spring", stiffness: 260, damping: 22 }}
          >
            <rect
              x={p.x - p.w / 2}
              y={p.y - NODE_H / 2}
              width={p.w}
              height={NODE_H}
              rx={12}
              className={n.highlight ? "fill-(--accent)" : "fill-neutral-100 stroke-neutral-200"}
              strokeWidth={1}
            />
            {n.icon && (
              <LucideIcon
                name={n.icon}
                x={p.x - 10}
                y={p.y - NODE_H / 2 + 8}
                width={20}
                height={20}
                className={n.highlight ? "text-white" : "text-neutral-600"}
                strokeWidth={1.8}
              />
            )}
            <text
              x={p.x}
              y={n.icon ? p.y + NODE_H / 2 - 12 : p.y + 4}
              textAnchor="middle"
              className={`text-[11px] font-medium ${n.highlight ? "fill-white" : "fill-neutral-700"}`}
            >
              {n.label}
            </text>
          </motion.g>
        );
      })}
    </svg>
  );
}
