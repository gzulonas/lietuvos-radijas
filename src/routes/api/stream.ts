import { createFileRoute } from "@tanstack/react-router";

const HOP_LIMIT = 3;

function isPublicUrl(raw: string): URL | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "0.0.0.0" ||
    host === "::1"
  ) {
    return null;
  }
  const ip = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (ip) {
    const a = Number(ip[1]);
    const b = Number(ip[2]);
    const bad =
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168);
    if (bad) return null;
  }
  return url;
}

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
