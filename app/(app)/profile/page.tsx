import { getSession } from "@/lib/session";
import { theme } from "@/lib/lib";

const ProfilePage = async () => {
  const session = await getSession();

  return (
    <section aria-labelledby="h" className="flex flex-col gap-3">
      <h1 id="h" className={theme.heading}>Profile</h1>
      <div className={theme.card}>
        <p className="font-medium">{session?.name}</p>
        {session?.email && <p className={theme.muted}>{session.email}</p>}
        <p className={theme.muted}>
          {session?.provider === "goodreads" ? "Connected to Goodreads" : "Goodreads not connected yet"}
        </p>
      </div>
    </section>
  );
};

export default ProfilePage;
