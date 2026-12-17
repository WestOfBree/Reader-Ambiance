import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { theme } from "@/lib/lib";
import LoginForm from "@/Components/login/login-form";

const RedirectIfSignedIn = async () => {
  if (await getSession()) redirect("/browse");
  return null;
};

const LoginPage = () => {
  return (
    <main className={`flex min-h-dvh items-center justify-center px-5 py-10 ${theme.page}`}>
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <div className={`w-full max-w-sm ${theme.card}`}>
        <p className="text-4xl" aria-hidden="true">📚🎶</p>
        <h1 className={`${theme.heading} mt-2`}>Reader Ambiance</h1>
        <p className={`${theme.muted} mb-6 mt-1`}>
          Sound that fits the chapter you&apos;re in. Sign in to save your favorite tracks, or explore as a guest.
        </p>
        <LoginForm />
      </div>
    </main>
  );
};

export default LoginPage;
