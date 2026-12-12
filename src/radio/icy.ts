import { isPublicUrl } from "./safe-url";

const HOP_LIMIT = 3;

function titleFromIcy(text: string): string | null {
  const match = /StreamTitle='([^']*)'/.exec(text);
  const title = match?.[1]?.replace(/\s+/g, " ").trim();
  return title || null;
}

async function readTitle(target: string, hops: number): Promise<string | null> {
  const url = isPublicUrl(target);
  if (!url || hops > HOP_LIMIT) return null;
  const response = await fetch(url, {
    redirect: "manual",
    headers: {
      "user-agent": "LietuvosRadijas/1.0",
      "icy-metadata": "1",
      accept: "*/*",
    },
    signal: AbortSignal.timeout(8000),
  });
  if ([301, 302, 303, 307, 308].includes(response.status)) {
    const loc = response.headers.get("location");
    if (!loc) return null;
    return readTitle(new URL(loc, url).toString(), hops + 1);
  }
  const headerTitle = response.headers.get("icy-description") || response.headers.get("icy-name");
  const interval = Number(response.headers.get("icy-metaint"));
  if (!response.body || !Number.isFinite(interval) || interval <= 0 || interval > 128000) {
    await response.body?.cancel();
    return headerTitle;
  }
  const reader = response.body.getReader();
  const parts: Uint8Array[] = [];
  let got = 0;
  try {
    while (got < interval + 1) {
      const { done, value } = await reader.read();
      if (done || !value) return headerTitle;
      parts.push(value);
      got += value.length;
    }
    const head = concat(parts);
    const length = head[interval] * 16;
    while (got < interval + 1 + length) {
      const { done, value } = await reader.read();
      if (done || !value) break;
      parts.push(value);
      got += value.length;
    }
    const body = concat(parts);
    const text = new TextDecoder("latin1").decode(body.subarray(interval + 1, interval + 1 + length));
    return titleFromIcy(text) || headerTitle;
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}

function concat(parts: Uint8Array[]): Uint8Array {
  const size = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

export function readIcyTitle(target: string): Promise<string | null> {
  return readTitle(target, 0);
}
