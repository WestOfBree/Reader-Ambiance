import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "ra_session";
const MAX_AGE = 60 * 60 * 24 * 30;

export type Session = {
  uid: string;
  name: string;
  email?: string;
  // "goodreads" is reserved for a future Goodreads link
  provider: "firebase" | "goodreads";
};

const secret = () => process.env.SESSION_SECRET ?? "dev-only-secret-change-me";

const sign = (payload: string) =>
  createHmac("sha256", secret()).update(payload).digest("base64url");

export const createSession = async (session: Session): Promise<void> => {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
};

export const getSession = async (): Promise<Session | null> => {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;

  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(sig);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return null;
  }
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString()) as Session;
    return session.uid ? session : null;
  } catch {
    return null;
  }
};

export const destroySession = async (): Promise<void> => {
  (await cookies()).delete(COOKIE);
};
