import Link from "next/link";
import { WifiOff } from "lucide-react";

export const metadata = { title: "Offline" };

// Shown only for a page that wasn't saved for offline use. Every lesson is, so this is rare.
export default function OfflinePage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <WifiOff size={40} className="text-neutral-400" aria-hidden />
      <h1 className="text-2xl font-bold">You&apos;re offline</h1>
      <p className="text-neutral-500">This page isn&apos;t saved on your phone yet. Your lessons still work.</p>
      <Link href="/" className="rounded-2xl bg-neutral-900 px-5 py-3 font-semibold text-neutral-50">
        Go to Today
      </Link>
    </main>
  );
}
