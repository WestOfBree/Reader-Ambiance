import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

const MAX_TRACKS = 200;
const UNAVAILABLE = /^\[(private|deleted) video\]$/i;

type Item = { id: string; title: string };
type Result = { title: string; tracks: Item[]; truncated: boolean };

const finish = (title: string, all: Item[]): Result => {
  const seen = new Set<string>();
  const tracks = all.filter((t) => {
    if (UNAVAILABLE.test(t.title) || seen.has(t.id)) return false;
    seen.add(t.id);
    return true;
  });
  return { title, tracks: tracks.slice(0, MAX_TRACKS), truncated: tracks.length > MAX_TRACKS };
};

// Preferred path: official API, paginated. Needs YOUTUBE_API_KEY (the free quota is plenty).
const fromApi = async (list: string, key: string): Promise<Result | null> => {
  const base = "https://www.googleapis.com/youtube/v3";
  const meta = await fetch(`${base}/playlists?part=snippet&id=${list}&key=${key}`);
  if (!meta.ok) return null;
  const title = ((await meta.json()) as { items?: { snippet: { title: string } }[] }).items?.[0]?.snippet.title;
  if (!title) return null;

  const items: Item[] = [];
  let token = "";
  do {
    const res = await fetch(`${base}/playlistItems?part=snippet&maxResults=50&playlistId=${list}&key=${key}${token}`);
    if (!res.ok) break;
    const page = (await res.json()) as {
      nextPageToken?: string;
      items: { snippet: { title: string; resourceId: { videoId: string } } }[];
    };
    items.push(...page.items.map((i) => ({ id: i.snippet.resourceId.videoId, title: i.snippet.title })));
    token = page.nextPageToken ? `&pageToken=${page.nextPageToken}` : "";
  } while (token && items.length < MAX_TRACKS + 50);
  return finish(title, items);
};

// Collects every video in YouTube's embedded page data (old and new renderer layouts)
const collect = (node: unknown, out: Item[]): void => {
  if (Array.isArray(node)) return node.forEach((n) => collect(n, out));
  if (!node || typeof node !== "object") return;
  const obj = node as Record<string, unknown>;
  const renderer = obj.playlistVideoRenderer as
    | { videoId?: string; title?: { runs?: { text: string }[]; simpleText?: string } }
    | undefined;
  if (renderer?.videoId) {
    out.push({
      id: renderer.videoId,
      title: renderer.title?.runs?.[0]?.text ?? renderer.title?.simpleText ?? "Untitled track",
    });
  }
  const lockup = obj.lockupViewModel as
    | { contentId?: string; contentType?: string; metadata?: { lockupMetadataViewModel?: { title?: { content?: string } } } }
    | undefined;
  if (lockup?.contentId && lockup.contentType === "LOCKUP_CONTENT_TYPE_VIDEO") {
    out.push({
      id: lockup.contentId,
      title: lockup.metadata?.lockupMetadataViewModel?.title?.content ?? "Untitled track",
    });
  }
  Object.values(obj).forEach((v) => collect(v, out));
};

// Fallback without a key: read the public playlist page (first ~100 videos)
const fromPage = async (list: string): Promise<Result | null> => {
  const res = await fetch(`https://www.youtube.com/playlist?list=${list}&hl=en`, {
    headers: { "User-Agent": "Mozilla/5.0 (compatible; ReaderAmbiance/1.0)", "Accept-Language": "en" },
  });
  if (!res.ok) return null;
  const html = await res.text();
  const marker = "var ytInitialData = ";
  const start = html.indexOf(marker);
  const end = start === -1 ? -1 : html.indexOf(";</script>", start);
  if (end === -1) return null;

  try {
    const data = JSON.parse(html.slice(start + marker.length, end)) as {
      metadata?: { playlistMetadataRenderer?: { title?: string } };
    };
    const items: Item[] = [];
    collect(data, items);
    if (items.length === 0) return null;
    return finish(data.metadata?.playlistMetadataRenderer?.title ?? "Imported playlist", items);
  } catch {
    return null;
  }
};

export const GET = async (request: Request) => {
  if (!(await getSession())) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const list = new URL(request.url).searchParams.get("list") ?? "";
  if (!/^[\w-]{10,64}$/.test(list)) {
    return NextResponse.json({ error: "Invalid playlist id" }, { status: 400 });
  }

  const key = process.env.YOUTUBE_API_KEY;
  const result = (key ? await fromApi(list, key).catch(() => null) : null) ?? (await fromPage(list).catch(() => null));
  if (!result || result.tracks.length === 0) {
    return NextResponse.json(
      { error: "Couldn't read that playlist. Make sure it's public or unlisted and has videos." },
      { status: 404 },
    );
  }
  return NextResponse.json(result);
};
