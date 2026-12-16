import { theme } from "@/lib/lib";

const FriendsPage = () => (
  <section aria-labelledby="h" className="flex flex-col gap-3">
    <h1 id="h" className={theme.heading}>Friends</h1>
    <p className={`${theme.card} ${theme.muted}`}>
      A place to see what your friends are listening to while they read is coming soon.
    </p>
  </section>
);

export default FriendsPage;
