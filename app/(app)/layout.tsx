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
  const session = await getSession();
  if (!session) redirect("/login");
  const guestId = session.provider === "guest" ? session.uid : undefined;
  return (
    <PlayerProvider>
      <LibraryProvider key={session.uid} guestId={guestId}>
        <div className={`min-h-dvh pb-52 ${theme.page}`}>
          <header className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
            <span className="font-serif text-lg font-semibold">📚 Reader Ambiance</span>
            <LogoutButton guestId={guestId} />
          </header>
          <main className="mx-auto max-w-xl px-4 py-2">
            {guestId && (
              <p role="status" className="mb-4 rounded-xl bg-rose-100 p-3 text-sm text-slate-700">
                Guest session: changes stay in this tab and disappear when you log out or close it.
              </p>
            )}
            {children}
          </main>
          <MiniPlayer />
          <Suspense fallback={null}>
            <NavTabs />
          </Suspense>
        </div>
      </LibraryProvider>
    </PlayerProvider>
  );
};

const AppLayout = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<PageSkeleton label="Opening your book…" />}>
    <AuthGate>{children}</AuthGate>
  </Suspense>
);

export default AppLayout;
