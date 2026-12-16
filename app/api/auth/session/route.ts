import { NextResponse } from "next/server";
import { verifyIdToken } from "@/lib/firebase-verify";
import { createSession } from "@/lib/session";

// Exchanges a Firebase ID token for our signed session cookie
export const POST = async (request: Request) => {
  const body = (await request.json().catch(() => null)) as { idToken?: string } | null;
  if (!body?.idToken) {
    return NextResponse.json({ error: "Missing token" }, { status: 400 });
  }

  try {
    const user = await verifyIdToken(body.idToken);
    await createSession({ ...user, provider: "firebase" });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid or expired token" }, { status: 401 });
  }
};
