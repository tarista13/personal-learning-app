# Personal Learning App: Spec

## Goals

The app replaces scrolling with 5–10 minute lessons that each leave you understanding one idea well. It runs on your iPhone, it's just for you, and it costs nothing.

What it's for:

- **Replace social media:** something worth opening when you'd otherwise scroll.
- **Discover new ideas** across seven topics.
- **Self-improvement** that builds up over time.
- **Stay focused, understand fully, keep it simple.**

Design rules that follow from that:

1. **A daily stopping point.** You set a daily goal (default 10 minutes). Once you hit it, the app says you're done for today instead of offering more. There's no endless feed.
2. **One idea per card.** A short headline, 1–4 sentences and one visual. Plain words, and a term gets defined the first time it shows up.
3. **Simple first, deeper when you want it.** Each lesson covers the core idea. Optional "Go deeper" cards add detail when you want the full picture.
4. **Check understanding, then come back to it.** Each lesson has 1–3 quiz questions. Ones you miss come back later in a Review queue.
5. **Room to reflect.** Philosophy and personal development lessons can end with a short prompt you answer in a sentence or two, saved on your phone.
6. **Nothing to sign into.** No accounts, ads, notifications or tracking.

## Tech stack

It's a Next.js web app you add to your iPhone home screen. It opens full screen like a normal app, works offline and costs $0, with no Mac or Apple developer account needed.

| Part | Choice | Why |
| --- | --- | --- |
| Framework | Next.js (App Router) + TypeScript | You already know it |
| Styling | Tailwind CSS | Quick mobile-first layouts |
| Animation and swiping | Motion (formerly Framer Motion) | Card transitions, swipe gestures, animated visuals |
| Icons | lucide-react | Free icon set for visuals and navigation |
| Lesson content | JSON files in `/content`, checked with Zod | A broken lesson fails the build instead of breaking on your phone |
| Saving progress | localStorage on the phone | No backend or database to run |
| Install and offline | Web app manifest + service worker (Serwist) | Home-screen icon, full screen, works without signal |
| Hosting | Vercel Hobby (free), deployed from a GitHub repo | Push to GitHub and it redeploys |

Always open it from the home-screen icon, not a Safari tab, so your progress is kept with the installed app. The Vercel URL is public, but only lesson content lives there. Your progress stays on your phone.

## Topics and course map

Content is organized in four levels: **Category → Course → Lesson (about 5 minutes) → Cards (12–14 per lesson)**. Each of your goals below becomes one course.

| Category | Courses |
| --- | --- |
| Technology & AI | AI Foundations path, 11 courses in order (below) · Succeeding in the age of AI · Keeping up with technology |
| System Design | Building blocks path, 8 courses in order (below) |
| Philosophy | Sharpen critical thinking · Overcome adversity with Stoicism · Ancient philosophers · Better decisions with ethics · Debate using different philosophies · Reflect on happiness and success · Navigate life issues |
| Money & Finance | The psychology of money · Invest like a fund manager · Grow wealth through personal finance · Build better financial habits |
| History | Perspective on current events · Historical literacy · Analyzing historical narratives · Recognizing patterns in history |
| Personal Development | Habits of high achievers · Beat procrastination · Build resilience · Manage time well · Find meaning and joy |
| Health & Wellness | Eat healthier · Exercise and mindfulness · Manage and reduce stress |

**System Design path.** Since you're starting from zero, these courses unlock in order, and each builds on the one before:

1. How the web works: clients, servers, DNS, HTTP
2. Scaling basics: vertical vs. horizontal, load balancers
3. Caching: where caches live, what to cache, invalidation
4. Databases: SQL vs. NoSQL, indexes, replication, sharding
5. Async work: message queues, background jobs, events
6. APIs: REST, rate limiting, versioning
7. Trade-offs: consistency, availability, CAP, latency
8. Putting it together: designing a URL shortener, a news feed and a chat app

**AI Foundations path.** This builds what you need to talk about AI confidently at a high level in interviews and to work toward an AI engineering role. It also unlocks in order:

1. The AI landscape: AI vs. machine learning vs. deep learning vs. generative AI, narrow vs. general AI, supervised, unsupervised and reinforcement learning, and the main AI job roles
2. How machine learning works: data, features, training, overfitting, measuring accuracy
3. Neural networks and deep learning: layers, how training works, the main model types (CNNs, RNNs, transformers)
4. How LLMs work: tokens, embeddings, attention, pretraining, fine-tuning, RLHF, context windows, hallucinations
5. Working with LLMs: prompting, APIs, structured output, temperature, cost and latency
6. Embeddings and vector search: turning meaning into numbers, similarity search, vector databases
7. RAG: chunking, retrieval, reranking, grounding answers in sources, common failure points
8. Agents and tool use: function calling, MCP, multi-step agents and where they break
9. Choosing an approach: prompting vs. RAG vs. fine-tuning, and when to use each
10. Shipping AI responsibly: evals, guardrails, monitoring, bias, privacy and governance
11. Putting it together: designing AI features end to end, such as a support bot with RAG or a research agent (uses the System Design path)

Everything outside these two paths can be taken in any order.

Health & Wellness lessons stick to general, well-established information, not medical advice.

## Lesson JSON format

Each course is one JSON file at `content/courses/<category-id>/<course-id>.json`. Categories are listed once in `content/categories.json`. Adding a course means adding a file. **Never rename an id after you've used a lesson,** because your saved progress points at those ids.

**categories.json**

```json
[
  { "id": "technology-ai", "title": "Technology & AI", "icon": "cpu", "color": "#8B5CF6" },
  { "id": "system-design", "title": "System Design", "icon": "network", "color": "#3B82F6" },
  { "id": "philosophy", "title": "Philosophy", "icon": "landmark", "color": "#F59E0B" },
  { "id": "finance", "title": "Money & Finance", "icon": "wallet", "color": "#10B981" },
  { "id": "history", "title": "History", "icon": "scroll", "color": "#B45309" },
  { "id": "personal-development", "title": "Personal Development", "icon": "sprout", "color": "#EC4899" },
  { "id": "health", "title": "Health & Wellness", "icon": "heart-pulse", "color": "#EF4444" }
]
```

**Paths.** A course in an ordered path (System Design's "Building blocks" or "AI Foundations") sets `"path"` to the path's name, and `order` is its step number. Explore shows a path's courses as numbered steps. Courses without `path` can be taken in any order. Validation checks that a path stays within one category and that no two of its courses share a step number.

**Card types.** Every card has an `id` and a `type`. `visual` is optional on any text card.

| Type | Use it for | Fields |
| --- | --- | --- |
| intro | The hook: a question or scenario | headline, body, visual |
| concept | One idea | headline, body, visual |
| example | A real-world case of the idea | headline, body, visual |
| deeper | Optional detail, behind a "Go deeper" button | headline, body, visual |
| quiz | Checking understanding | question, options (2–4), answer (index), explanation |
| reflect | A personal prompt, answer saved on the phone | prompt |
| recap | End-of-lesson summary | points (3–5) |
| sort | Telling two ideas apart: put each item in one of two groups | prompt, groups (2), items (3–6: text, group 0 or 1, optional why) |
| match | Vocabulary: tap a term, then its meaning | prompt (optional), pairs (3–5: left, right) |
| scenario | Trade-offs and judgment calls: pick what you'd do, see how it plays out | situation, prompt, choices (2–3: text, outcome) |

Quiz, sort, match and scenario cards are exercises: you can't move on until you've finished them. A scenario has no wrong answer, and you can open every choice's outcome.

**Lesson length.** `npm run validate` estimates each lesson's time (reading at ~200 words a minute, plus time for visuals and exercises) and warns when the lesson's `minutes` is 2 or more minutes off. Run `npm run validate -- --times` to see every lesson's estimate. A 5-minute lesson is about 12–14 cards with 2–3 exercises.

**Visual kinds.** These are coded once as React components and animated on entry, so a lesson only describes them. You never draw anything.

| Kind | Good for | Fields |
| --- | --- | --- |
| icon | A single symbol | icon (a lucide name) |
| stat | One big number | value, label |
| steps | A process in order | items |
| compare | Two options side by side | left and right, each with title and points |
| diagram | Systems: boxes and arrows | nodes (id, label, icon, highlight), edges |
| bars | Comparing amounts (finance) | items (label, value), unit |
| timeline | Dates and eras (history) | events (year, label) |
| quote | A short line from a public-domain source | text, author |

**Example course file** (`content/courses/system-design/sd-02-scaling-basics.json`, one lesson shown)

```json
{
  "id": "sd-02-scaling-basics",
  "title": "Scaling Basics",
  "subtitle": "What to do when one server isn't enough",
  "category": "system-design",
  "order": 2,
  "prerequisites": ["sd-01-how-the-web-works"],
  "path": "Building blocks",
  "level": "beginner",
  "lessons": [
    {
      "id": "load-balancers",
      "title": "Load Balancers",
      "minutes": 5,
      "cards": [
        {
          "id": "lb-1",
          "type": "intro",
          "headline": "One server, a million users",
          "body": "Your app goes viral. One server can only handle so many requests at once. What now?",
          "visual": { "kind": "icon", "icon": "server-crash" }
        },
        {
          "id": "lb-2",
          "type": "concept",
          "headline": "Spread the work out",
          "body": "A load balancer sits in front of several servers and sends each request to one that has room.",
          "visual": {
            "kind": "diagram",
            "nodes": [
              { "id": "users", "label": "Users", "icon": "users" },
              { "id": "lb", "label": "Load balancer", "icon": "split", "highlight": true },
              { "id": "s1", "label": "Server 1", "icon": "server" },
              { "id": "s2", "label": "Server 2", "icon": "server" },
              { "id": "s3", "label": "Server 3", "icon": "server" }
            ],
            "edges": [["users", "lb"], ["lb", "s1"], ["lb", "s2"], ["lb", "s3"]]
          }
        },
        {
          "id": "lb-3",
          "type": "concept",
          "headline": "How it picks a server",
          "body": "Round robin takes turns. Least connections picks whichever server is least busy.",
          "visual": {
            "kind": "compare",
            "left": { "title": "Round robin", "points": ["Simple", "Ignores how busy a server is"] },
            "right": { "title": "Least connections", "points": ["Adapts to load", "Has to track every server"] }
          }
        },
        {
          "id": "lb-4",
          "type": "deeper",
          "headline": "Health checks",
          "body": "The load balancer pings each server every few seconds and stops sending traffic to any that don't answer."
        },
        {
          "id": "lb-5",
          "type": "quiz",
          "question": "Server 2 crashes. What does the load balancer do?",
          "options": ["Sends errors to users", "Stops routing to Server 2", "Restarts Server 2"],
          "answer": 1,
          "explanation": "Health checks notice the server is down, so requests go to the healthy servers instead."
        },
        {
          "id": "lb-6",
          "type": "recap",
          "points": [
            "A load balancer spreads requests across servers",
            "An algorithm decides which server gets each request",
            "Health checks route around failed servers"
          ]
        }
      ]
    }
  ]
}
```

## Screens

There are six screens. Four sit on a bottom tab bar (Today, Explore, Review, Progress), and every lesson plays in one full-screen player that hides the tab bar.

Navigation:

```
Bottom tab bar:  Today | Explore | Review | Progress

Today   --(Continue or Discover)-->  Lesson player
Explore --(pick a course)-->  Course  --(start or continue)-->  Lesson player
Review  --(cards due)-->  Review session (same player, review cards only)
Lesson player --(after the last card)-->  Lesson complete  -->  back to Today
```

| Screen | What's on it |
| --- | --- |
| Today (home) | Streak, a ring showing minutes today against your goal, a Continue card that resumes where you stopped, 2 Discover picks from categories you haven't opened lately, and a Review button showing how many cards are due. Once the goal is met it shows "You're done for today"; you can still keep going on purpose. |
| Explore | The 7 category tiles. Tapping one lists its courses with progress bars. System Design and AI Foundations show their paths in order, with later courses locked until the one before is done. |
| Course | Title, description, the lesson list with checkmarks and minutes, and a Start or Continue button. |
| Lesson player | Full screen. Segmented progress bar at the top. Tap the right side or swipe left to advance, tap the left side to go back, X to close (progress is kept). Quiz cards give instant feedback and the explanation. Deeper cards show a "Go deeper" button or let you skip. Reflect cards have a text box. Ends with a Lesson complete screen: minutes, streak, and the next lesson. |
| Review | The same player, with only the cards due today: quiz questions you missed, sort and match cards you made mistakes on, and each finished lesson's recap, spaced out over days. Each card shows which course and lesson it's from. |
| Progress | Current and longest streak, minutes this week, lessons done per category, your reflection journal, and settings (daily goal, export and import a backup). |

## Saving progress

All progress lives in one localStorage entry, `learn-app:v1`, on your phone. Lessons are read-only files, and this is the only data that changes.

```json
{
  "version": 1,
  "settings": { "dailyGoalMinutes": 10, "lastExportedAt": "2026-11-20T09:00:00.000Z" },
  "streak": { "current": 4, "longest": 12, "lastActiveDate": "2026-11-27" },
  "days": { "2026-11-27": { "minutes": 8, "cards": 34 } },
  "lessons": {
    "sd-02-scaling-basics/load-balancers": { "lastCardId": "lb-4", "completedAt": null, "updatedAt": "2026-11-27T08:15:00.000Z" }
  },
  "review": [
    { "card": "sd-02-scaling-basics/load-balancers/lb-5", "due": "2026-11-30", "intervalDays": 3 }
  ],
  "reflections": [
    { "card": "stoicism/dichotomy-of-control/r-1", "date": "2026-11-27", "text": "..." }
  ]
}
```

Rules:

- **Streak:** a day counts once you finish at least one lesson or review session.
- **Minutes:** count only time spent in the player, and pause when the app goes to the background.
- **Review spacing:** a missed quiz question (or a sort or match card with a mistake) is due the next day, and a lesson's recap is due the day after you finish the lesson. Re-reading a recap in Review counts as a right answer. Each correct answer in Review pushes it out 1 → 3 → 7 → 14 → 30 days. A miss sends it back to 1 day.
- **Reflections:** each reflect card keeps one journal entry; answering it again updates the entry, and clearing the text removes it.
- **Backup:** Export downloads this JSON as a file (on iPhone, through the share sheet: "Save to Files") and Import restores it. Import checks the file first and keeps a copy of the replaced data in localStorage. `settings.lastExportedAt` records the last export so the Progress screen can remind you. Deleting the home-screen app erases its data, so export now and then.
- **Last opened:** each lesson entry also keeps `updatedAt`, the last time it was opened. Continue uses it to pick the most recent lesson, and Discover uses it to find categories you haven't opened lately.
- **Content updates:** progress is keyed by course, lesson and card ids, so new lessons can be added without touching saved progress.

## Build plan for Claude Code

Build it in five phases. Have Claude Code finish and test one phase at a time. Save this file in the repo as `SPEC.md` and point to it from `CLAUDE.md` so every session starts from the same plan.

**Folder layout**

```
app/
  (tabs)/                       Route group: screens with the bottom tab bar (URLs unchanged)
    page.tsx                    Today
    explore/page.tsx            Categories
    explore/[category]/page.tsx Courses in a category
    course/[courseId]/page.tsx  Course
    review/page.tsx             Review
    progress/page.tsx           Progress + settings
  learn/[courseId]/[lessonId]/page.tsx   Lesson player (outside the group, so no tab bar)
  manifest.ts                   Home-screen app manifest
components/
  cards/                        One component per card type
  visuals/                      One component per visual kind
content/
  categories.json
  courses/<category-id>/<course-id>.json
lib/
  schema.ts                     Zod schemas for categories, courses, cards, visuals
  content.ts                    Loads and validates all content at build time
  progress.ts                   localStorage store, streak, minutes, review spacing
```

**Phase 1: one lesson end to end**

- [x] Scaffold Next.js + TypeScript + Tailwind + Motion + lucide-react
- [x] Write the Zod schemas in `lib/schema.ts` and a `validate-content` script that runs before every build
- [x] Add the example Scaling Basics course from this doc
- [x] Build the lesson player with all 7 card types
- [x] Build the icon, stat, steps, compare and diagram visuals

**Phase 2: browsing**

- [x] Explore, category and course pages, read from `/content` at build time
- [x] Bottom tab bar

**Phase 3: progress**

- [x] `lib/progress.ts`: resume position, lesson complete, streak, minutes
- [x] Lesson complete screen
- [x] Today screen with the daily goal ring and "done for today" state
- [x] Lock System Design and AI Foundations courses until the previous one is done

**Phase 4: on your phone**

- [x] App icon and manifest (standalone display, theme color)
- [x] Service worker for offline use
- [x] Push to GitHub, deploy on Vercel, open in Safari, Add to Home Screen
- [x] Test a full lesson in airplane mode

**Phase 5: the rest**

- [x] Review queue with the spacing rules
- [x] Reflect cards and the journal on Progress
- [x] Bars, timeline and quote visuals
- [x] Export and import backup
- [x] Dark mode

## Prompt for generating lessons

Paste this into a Claude chat, fill in the brackets, and save the reply as the course file. The validate script catches anything off-format before it reaches your phone.

```
Write a course for my personal learning app as JSON in the format below.

Course: [title, e.g. Overcome adversity with Stoicism]
Category id: [e.g. philosophy]
Course id: [e.g. stoicism]
Path: [only for path courses: "Building blocks" or "AI Foundations", plus its step number as "order"; otherwise leave "path" out]
My level: [new to this / some background]
Length: [4-6] lessons, about 5 minutes each, 12-14 cards per lesson

Rules:
- One idea per card. Headlines under 8 words, bodies 2-4 short sentences.
- Plain words. Define any term the first time it appears.
- Each lesson: an intro card, 4-6 concept cards with visuals, one real-world
  example, 2 quiz questions, at least one sort or match card, and a recap.
- Use a "scenario" card for a judgment call or trade-off (great for
  philosophy, personal development and system design): 2-3 realistic
  choices, each with an honest outcome, no single "right" answer.
- Put extra detail in "deeper" cards so the main path stays simple.
- Philosophy and personal development lessons end with one "reflect" card.
- Use only these card types: intro, concept, example, deeper, quiz, reflect,
  recap, sort, match, scenario.
- Only test ideas the lesson has already taught on the main path, not in
  "deeper" cards (those can be skipped).
- Use only these visual kinds: icon, stat, steps, compare, diagram, bars,
  timeline, quote. Icons must be lucide icon names.
- Write in your own words. Quotes only from public-domain sources.
- Ids are lowercase with dashes and unique within the course.
- Return only the JSON.

Format example:
[paste the example course file from the spec]
```
