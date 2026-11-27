/// <reference lib="esnext" />
/// <reference lib="webworker" />
// The service worker. Bundled by app/serwist/[path]/route.ts and served at /serwist/sw.js.
// Every page and build asset is precached at install, so the whole app works offline.
import { defaultCache } from "@serwist/turbopack/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { NetworkOnly, Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

// In-app navigation fetches pages as RSC data (requests with an `RSC: 1` header), which
// isn't cached. Offline, Next.js 16 reacts to a failed RSC fetch by waiting for the network
// and retrying, so taps would do nothing. For a real navigation we answer with a plain HTML
// response instead, which makes Next fall back to a normal page load, served from the
// precache below.
// Prefetches and Next's connectivity check (a HEAD request) must still fail normally:
// answering those makes Next think it's back online and reload the current page, which
// cancels the navigation you asked for.
const isPrefetch = (r: Request) =>
  r.headers.has("Next-Router-Prefetch") || r.headers.has("Next-Router-Segment-Prefetch");

const rscOfflineFallback = {
  matcher: ({ request, sameOrigin }: { request: Request; sameOrigin: boolean }) =>
    sameOrigin && request.headers.get("RSC") === "1",
  handler: new NetworkOnly({
    plugins: [
      {
        handlerDidError: async ({ request }: { request: Request }) =>
          request.method === "GET" && !isPrefetch(request)
            ? new Response("<!doctype html><title>Offline</title>", {
                status: 200,
                headers: { "Content-Type": "text/html; charset=utf-8" },
              })
            : undefined, // let it fail like a real network error
      },
    ],
  }),
};

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [rscOfflineFallback, ...defaultCache],
  fallbacks: {
    entries: [{ url: "/~offline", matcher: ({ request }) => request.destination === "document" }],
  },
});

serwist.addEventListeners();
