import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";

// Looks up a video's title and checks it can be embedded in the player
export const GET = async (request: Request) => {
  if (!(await getSession())) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!/^[\w-]{11}$/.test(id)) {
    return NextResponse.json({ error: "Invalid video id" }, { status: 400 });
  }

  const res = await fetch(
    `https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${id}`,
  );
  if (res.status === 401) {
    return NextResponse.json({ error: "This video can't be played outside YouTube" }, { status: 422 });
  }
  if (!res.ok) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  const data = (await res.json()) as {
    title: string;
    author_name?: string;
    author_url?: string;
    thumbnail_url?: string;
  };
  return NextResponse.json({
    title: data.title,
    author: data.author_name ?? null,
    authorUrl: data.author_url ?? null,
    thumbnail: data.thumbnail_url ?? null,
  });
};
