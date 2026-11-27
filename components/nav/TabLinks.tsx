import Link from "next/link";
import { BarChart3, Compass, RotateCcw, Sun, type LucideIcon } from "lucide-react";

export type TabId = "today" | "explore" | "review" | "progress";

const TABS: { id: TabId; href: string; label: string; icon: LucideIcon }[] = [
  { id: "today", href: "/", label: "Today", icon: Sun },
  { id: "explore", href: "/explore", label: "Explore", icon: Compass },
  { id: "review", href: "/review", label: "Review", icon: RotateCcw },
  { id: "progress", href: "/progress", label: "Progress", icon: BarChart3 },
];

/** The four tabs. Rendered by TabBar, and as the no-highlight fallback while the URL resolves. */
export function TabLinks({ active }: { active: TabId | null }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-neutral-200 bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto flex max-w-md">
        {TABS.map(({ id, href, label, icon: Icon }) => {
          const isActive = id === active;
          return (
            <li key={id} className="flex-1">
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium ${
                  isActive ? "text-neutral-900" : "text-neutral-400"
                }`}
              >
                <Icon size={22} strokeWidth={isActive ? 2.2 : 1.8} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
