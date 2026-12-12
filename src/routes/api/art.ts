import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/art")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const { renderStationPng } = await import("@/radio/artwork");
        const url = new URL(request.url);
        const mark = url.searchParams.get("m") || "LR";
        const color = url.searchParams.get("c") || "3a3a3c";
        const png = await renderStationPng(mark, color);
        return new Response(new Uint8Array(png), {
          headers: {
            "content-type": "image/png",
            "content-length": String(png.length),
            "cache-control": "public, max-age=86400",
            "access-control-allow-origin": "*",
            "cross-origin-resource-policy": "cross-origin",
            "x-content-type-options": "nosniff",
          },
        });
      },
    },
  },
});
