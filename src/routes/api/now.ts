import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/now")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const target = new URL(request.url).searchParams.get("url") ?? "";
        const { readIcyTitle } = await import("@/radio/icy");
        try {
          const title = await readIcyTitle(target);
          return Response.json(
            { title },
            { headers: { "cache-control": "no-store" } },
          );
        } catch {
          return Response.json({ title: null }, { status: 200, headers: { "cache-control": "no-store" } });
        }
      },
    },
  },
});
