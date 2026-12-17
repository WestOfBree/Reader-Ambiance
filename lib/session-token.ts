import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "ra_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 30;

export type Session = {
  uid: string;
  name: string;
  email?: string;
  provider: "firebase" | "guest";
};

const secret = () => process.env.SESSION_SECRET ?? "dev-only-secret-change-me";

const sign = (payload: string) =>
  createHmac("sha256", secret()).update(payload).digest("base64url");

export const encodeSession = (session: Session): string => {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  return `${payload}.${sign(payload)}`;
};

// Returns the session only when the signature matches; shared by pages, API routes and the proxy
export const decodeSession = (raw: string | undefined): Session | null => {
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;

  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(sig);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString()) as Session;
    return session.uid ? session : null;
  } catch {
    return null;
  }
};
