import { Suspense } from "react";
import { TabBar } from "@/components/nav/TabBar";
import { TabLinks } from "@/components/nav/TabLinks";

// Every screen with the bottom tab bar. The lesson player (app/learn) lives outside this group so it stays full screen.
export default function TabsLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <main className="mx-auto w-full max-w-md flex-1 px-5 pt-[max(env(safe-area-inset-top),1.5rem)] pb-[calc(6rem+env(safe-area-inset-bottom))]">
        {children}
      </main>
      {/* usePathname can suspend under Cache Components; the fallback is the same bar with no tab highlighted. */}
      <Suspense fallback={<TabLinks active={null} />}>
        <TabBar />
      </Suspense>
    </>
  );
}
