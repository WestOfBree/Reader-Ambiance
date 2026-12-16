"use server";

import { redirect } from "next/navigation";
import { destroySession } from "./session";

export const logout = async (): Promise<void> => {
  await destroySession();
  redirect("/login");
};
