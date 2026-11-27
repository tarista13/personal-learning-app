import { z } from "zod";

/** Lowercase words joined by single dashes: "load-balancers", "lb-1". */
export const Id = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "ids must be lowercase with dashes (e.g. load-balancers)");

/** A lucide icon name in kebab-case, e.g. "server-crash". Existence is checked by the validate script. */
export const IconName = z
  .string()
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "icon names are kebab-case lucide names (e.g. server-crash)");

const Text = z.string().trim().min(1);

// ---------- Categories ----------

export const Category = z.strictObject({
  id: Id,
  title: Text,
  icon: IconName,
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "color must be a hex code like #3B82F6"),
});
export const Categories = z.array(Category).min(1);

// ---------- Visuals ----------

const IconVisual = z.strictObject({ kind: z.literal("icon"), icon: IconName });

const StatVisual = z.strictObject({ kind: z.literal("stat"), value: Text, label: Text });

const StepsVisual = z.strictObject({ kind: z.literal("steps"), items: z.array(Text).min(2).max(6) });

const CompareSide = z.strictObject({ title: Text, points: z.array(Text).min(1).max(4) });
const CompareVisual = z.strictObject({ kind: z.literal("compare"), left: CompareSide, right: CompareSide });

const DiagramNode = z.strictObject({
  id: Id,
  label: Text,
  icon: IconName.optional(),
  highlight: z.boolean().optional(),
});
const DiagramVisual = z.strictObject({
  kind: z.literal("diagram"),
  nodes: z.array(DiagramNode).min(2).max(8),
  edges: z.array(z.tuple([Id, Id])),
});

const BarsVisual = z.strictObject({
  kind: z.literal("bars"),
  items: z.array(z.strictObject({ label: Text, value: z.number() })).min(2).max(6),
  unit: z.string().optional(),
});

const TimelineVisual = z.strictObject({
  kind: z.literal("timeline"),
  events: z.array(z.strictObject({ year: z.union([z.number(), Text]), label: Text })).min(2).max(6),
});

const QuoteVisual = z.strictObject({ kind: z.literal("quote"), text: Text, author: Text });

export const Visual = z.discriminatedUnion("kind", [
  IconVisual,
  StatVisual,
  StepsVisual,
  CompareVisual,
  DiagramVisual,
  BarsVisual,
  TimelineVisual,
  QuoteVisual,
]);

// ---------- Cards ----------

const textCard = <T extends string>(type: T) =>
  z.strictObject({
    id: Id,
    type: z.literal(type),
    headline: Text,
    body: Text,
    visual: Visual.optional(),
  });

const QuizCard = z.strictObject({
  id: Id,
  type: z.literal("quiz"),
  question: Text,
  options: z.array(Text).min(2).max(4),
  answer: z.number().int().nonnegative(),
  explanation: Text,
});

const ReflectCard = z.strictObject({ id: Id, type: z.literal("reflect"), prompt: Text });

const RecapCard = z.strictObject({ id: Id, type: z.literal("recap"), points: z.array(Text).min(3).max(5) });

/** Tap a term, then its meaning, until every pair is matched. */
const MatchCard = z.strictObject({
  id: Id,
  type: z.literal("match"),
  prompt: Text.optional(),
  pairs: z.array(z.strictObject({ left: Text, right: Text })).min(3).max(5),
});

/** Put each item into one of two groups; wrong answers show why. */
const SortCard = z.strictObject({
  id: Id,
  type: z.literal("sort"),
  prompt: Text,
  groups: z.tuple([Text, Text]),
  items: z
    .array(z.strictObject({ text: Text, group: z.union([z.literal(0), z.literal(1)]), why: Text.optional() }))
    .min(3)
    .max(6),
});

/** A situation with 2-3 choices. Each choice has its own outcome; there's no single right answer. */
const ScenarioCard = z.strictObject({
  id: Id,
  type: z.literal("scenario"),
  situation: Text,
  prompt: Text,
  choices: z.array(z.strictObject({ text: Text, outcome: Text })).min(2).max(3),
});

export const Card = z.discriminatedUnion("type", [
  textCard("intro"),
  textCard("concept"),
  textCard("example"),
  textCard("deeper"),
  QuizCard,
  ReflectCard,
  RecapCard,
  MatchCard,
  SortCard,
  ScenarioCard,
]);

// ---------- Courses ----------

export const Lesson = z.strictObject({
  id: Id,
  title: Text,
  minutes: z.number().int().positive().max(15),
  cards: z.array(Card).min(1),
});

export const Course = z
  .strictObject({
    id: Id,
    title: Text,
    subtitle: Text,
    category: Id,
    order: z.number().int().nonnegative(),
    prerequisites: z.array(Id).default([]),
    /**
     * Optional: the name of an ordered path this course belongs to (e.g. "Building blocks",
     * "AI Foundations"). Courses in a path are shown as numbered steps, sorted by `order`.
     */
    path: Text.optional(),
    level: z.enum(["beginner", "intermediate", "advanced"]),
    lessons: z.array(Lesson).min(1),
  })
  .superRefine((course, ctx) => {
    const lessonIds = new Set<string>();
    const cardIds = new Set<string>();

    course.lessons.forEach((lesson, li) => {
      if (lessonIds.has(lesson.id)) {
        ctx.addIssue({ code: "custom", path: ["lessons", li, "id"], message: `duplicate lesson id "${lesson.id}"` });
      }
      lessonIds.add(lesson.id);

      lesson.cards.forEach((card, ci) => {
        const path = ["lessons", li, "cards", ci];
        if (cardIds.has(card.id)) {
          ctx.addIssue({ code: "custom", path: [...path, "id"], message: `duplicate card id "${card.id}" (must be unique within the course)` });
        }
        cardIds.add(card.id);

        if (card.type === "quiz" && card.answer >= card.options.length) {
          ctx.addIssue({
            code: "custom",
            path: [...path, "answer"],
            message: `answer index ${card.answer} is out of range for ${card.options.length} options`,
          });
        }

        if (card.type === "match") {
          for (const side of ["left", "right"] as const) {
            const texts = card.pairs.map((pair) => pair[side]);
            if (new Set(texts).size !== texts.length) {
              ctx.addIssue({ code: "custom", path: [...path, "pairs"], message: `match card has duplicate ${side} texts` });
            }
          }
        }

        if (card.type === "sort") {
          const used = new Set(card.items.map((item) => item.group));
          if (used.size < 2) {
            ctx.addIssue({ code: "custom", path: [...path, "items"], message: "sort card needs items in both groups" });
          }
        }

        if ("visual" in card && card.visual?.kind === "diagram") {
          const nodeIds = new Set(card.visual.nodes.map((n) => n.id));
          if (nodeIds.size !== card.visual.nodes.length) {
            ctx.addIssue({ code: "custom", path: [...path, "visual", "nodes"], message: "diagram node ids must be unique" });
          }
          card.visual.edges.forEach(([from, to], ei) => {
            for (const end of [from, to]) {
              if (!nodeIds.has(end)) {
                ctx.addIssue({
                  code: "custom",
                  path: [...path, "visual", "edges", ei],
                  message: `edge points to unknown node "${end}"`,
                });
              }
            }
          });
        }
      });
    });
  });

export type Category = z.infer<typeof Category>;
export type Visual = z.infer<typeof Visual>;
export type Card = z.infer<typeof Card>;
export type Lesson = z.infer<typeof Lesson>;
export type Course = z.infer<typeof Course>;
export type VisualOf<K extends Visual["kind"]> = Extract<Visual, { kind: K }>;
export type CardOf<T extends Card["type"]> = Extract<Card, { type: T }>;
