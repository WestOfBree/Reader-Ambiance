import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { theme } from "@/lib/lib";
import LogoutButton from "@/Components/logout-button";
import NavTabs from "@/Components/nav-tabs";
import MiniPlayer from "@/Components/mini-player";
import { PageSkeleton } from "@/Components/loading-skeleton";
import { PlayerProvider } from "@/Components/player-provider";
import { LibraryProvider } from "@/Components/library-provider";

// Reads the session cookie, so it must render inside Suspense
const AuthGate = async ({ children }: { children: React.ReactNode }) => {
  if (!(await getSession())) redirect("/login");
  return <>{children}</>;
};

const AppLayout = ({ children }: { children: React.ReactNode }) => (
  <PlayerProvider>
    <LibraryProvider>
    <div className={`min-h-dvh pb-52 ${theme.page}`}>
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
