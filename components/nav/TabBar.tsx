"use client";
import { usePathname } from "next/navigation";
import { TabLinks, type TabId } from "./TabLinks";

function tabFor(pathname: string): TabId | null {
  if (pathname === "/") return "today";
  if (pathname.startsWith("/explore") || pathname.startsWith("/course")) return "explore";
  if (pathname.startsWith("/review")) return "review";
  if (pathname.startsWith("/progress")) return "progress";
  return null;
}

export function TabBar() {
  return <TabLinks active={tabFor(usePathname())} />;
}
