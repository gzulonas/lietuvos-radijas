import { createFileRoute } from "@tanstack/react-router";
import { isPublicUrl } from "@/radio/safe-url";

const HOP_LIMIT = 3;

async function pull(target: string, hops: number): Promise<Response> {
  const url = isPublicUrl(target);
  if (!url || hops > HOP_LIMIT) return new Response("Bad stream", { status: 400 });
  const upstream = await fetch(url, {
    redirect: "manual",
    headers: {
      "user-agent": "LietuvosRadijas/1.0",
      "icy-metadata": "0",
      accept: "*/*",
    },
  });
  if ([301, 302, 303, 307, 308].includes(upstream.status)) {
    const loc = upstream.headers.get("location");
    if (!loc) return new Response("Bad redirect", { status: 502 });
    return pull(new URL(loc, url).toString(), hops + 1);
  }
  const headers = new Headers();
  headers.set("content-type", upstream.headers.get("content-type") || "audio/mpeg");
  headers.set("cache-control", "no-store");
  return new Response(upstream.body, { status: upstream.status, headers });
}

export const Route = createFileRoute("/api/stream")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const target = new URL(request.url).searchParams.get("url") ?? "";
        try {
          return await pull(target, 0);
        } catch {
          return new Response("Stream unreachable", { status: 502 });
        }
      },
    },
  },
});
