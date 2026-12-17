"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  type User,
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { startGuestSession } from "@/lib/actions";
import { theme } from "@/lib/lib";

type Mode = "signin" | "signup";

const friendlyError = (error: unknown): string => {
  const code = (error as { code?: string }).code ?? "";
  if (code.includes("invalid-credential") || code.includes("wrong-password") || code.includes("user-not-found"))
    return "Email or password is incorrect.";
  if (code.includes("email-already-in-use")) return "An account with that email already exists.";
  if (code.includes("weak-password")) return "Password must be at least 6 characters.";
  if (code.includes("invalid-email")) return "Please enter a valid email address.";
  if (code.includes("popup-closed") || code.includes("cancelled-popup")) return "";
  if (code.includes("too-many-requests")) return "Too many attempts — please wait a moment.";
  return "Something went wrong. Please try again.";
};

const LoginForm = () => {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Trade the Firebase ID token for our server session, then enter the app
  const finish = async (user: User) => {
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: await user.getIdToken() }),
    });
    if (!res.ok) throw new Error("session");
    router.replace("/browse");
    router.refresh();
  };

  const run = async (action: () => Promise<User>) => {
    setBusy(true);
    setError("");
    try {
      await finish(await action());
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    const name = String(form.get("name") ?? "").trim();
    const auth = getFirebaseAuth();

    run(async () => {
      if (mode === "signin") return (await signInWithEmailAndPassword(auth, email, password)).user;
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      if (name) await updateProfile(user, { displayName: name });
      return user;
    });
  };

  const continueAsGuest = async () => {
    setBusy(true);
    setError("");
    try {
      await startGuestSession();
      router.replace("/browse");
      router.refresh();
    } catch (err) {
      console.error("Could not start guest session:", err);
      setError("Couldn't start a guest session. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {isFirebaseConfigured ? (
      <>
      <div role="tablist" aria-label="Sign in or create account" className="grid grid-cols-2 gap-1 rounded-xl bg-rose-50 p-1">
        {(["signin", "signup"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`min-h-11 cursor-pointer rounded-lg text-sm font-medium transition active:scale-95 ${
              mode === m ? "bg-surface text-rose-600 shadow-sm" : "text-slate-600 hover:bg-surface/60"
            }`}
          >
            {m === "signin" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-3">
        {mode === "signup" && (
          <>
            <label htmlFor="name" className="text-sm font-medium">Reader name</label>
            <input id="name" name="name" type="text" autoComplete="nickname" className={theme.input} />
          </>
        )}
        <label htmlFor="email" className="text-sm font-medium">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className={theme.input} />
        <label htmlFor="password" className="text-sm font-medium">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          minLength={6}
          required
          className={theme.input}
        />
        <button type="submit" disabled={busy} className={`${theme.button} disabled:opacity-60`}>
          {busy ? "Opening your book…" : mode === "signin" ? "Start reading" : "Create account"}
        </button>
      </form>

      <button
        type="button"
        disabled={busy}
        onClick={() => run(async () => (await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider())).user)}
        className={`${theme.buttonGhost} disabled:opacity-60`}
      >
        Continue with Google
      </button>
      </>
      ) : (
        <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          Account sign-in isn&apos;t configured yet. Add the Firebase web app keys to <code>.env.local</code> and restart the
          dev server.
        </p>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={continueAsGuest}
        className={`${theme.buttonGhost} disabled:cursor-not-allowed disabled:opacity-60`}
      >
        Continue as guest
      </button>
      <p className={theme.muted}>Guest changes are temporary and stay in this tab until you log out or close it.</p>
      <p role="alert" className="min-h-5 text-sm text-red-600">{error}</p>
    </div>
  );
};

export default LoginForm;
