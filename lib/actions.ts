"use server";

import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { createSession, destroySession, getSession } from "./session";

export const startGuestSession = async (): Promise<void> => {
  if (await getSession()) throw new Error("A session is already active.");
  await createSession({ uid: randomUUID(), name: "Guest", provider: "guest" });
};

export const logout = async (): Promise<void> => {
  await destroySession();
  redirect("/login");
};
