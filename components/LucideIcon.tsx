import { CircleHelp, type LucideProps } from "lucide-react";
import { ICONS } from "./icon-registry.generated";

/** Renders a lucide icon from a kebab-case name used in content (e.g. "server-crash"). */
export function LucideIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = ICONS[name] ?? CircleHelp;
  return <Icon aria-hidden {...props} />;
}
