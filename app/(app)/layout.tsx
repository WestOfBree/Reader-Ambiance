import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { theme } from "@/lib/lib";
import LogoutButton from "./logout-button";
import NavTabs from "./nav-tabs";
import MiniPlayer from "./mini-player";
import { PageSkeleton } from "./loading-skeleton";
import { PlayerProvider } from "./player-provider";
import { LibraryProvider } from "./library-provider";

// Reads the session cookie, so it must render inside Suspense
const AuthGate = async ({ children }: { children: React.ReactNode }) => {
  if (!(await getSession())) redirect("/login");
  return <>{children}</>;
};

const AppLayout = ({ children }: { children: React.ReactNode }) => (
  <PlayerProvider>
    <LibraryProvider>
    <div className={`min-h-dvh pb-40 ${theme.page}`}>
      <header className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
        <span className="font-serif text-lg font-semibold">📚 Reader Ambiance</span>
        <LogoutButton />
      </header>
      <main className="mx-auto max-w-xl px-4 py-2">
        <Suspense fallback={<PageSkeleton label="Opening your book…" />}>
          <AuthGate>{children}</AuthGate>
        </Suspense>
      </main>
      <MiniPlayer />
      <Suspense fallback={null}>
        <NavTabs />
      </Suspense>
    </div>
    </LibraryProvider>
  </PlayerProvider>
);

export default AppLayout;
