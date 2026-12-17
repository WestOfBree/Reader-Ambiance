import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_MAX_AGE, decodeSession, encodeSession, type Session } from "./session-token";

export type { Session };

export const createSession = async (session: Session): Promise<void> => {
  (await cookies()).set(SESSION_COOKIE, encodeSession(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(session.provider === "firebase" ? { maxAge: SESSION_MAX_AGE } : {}),
  });
};

export const getSession = async (): Promise<Session | null> =>
  decodeSession((await cookies()).get(SESSION_COOKIE)?.value);

export const destroySession = async (): Promise<void> => {
  (await cookies()).delete(SESSION_COOKIE);
};
