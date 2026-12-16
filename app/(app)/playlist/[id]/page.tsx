import { Suspense } from "react";
import PlaylistDetails from "@/Components/playlist/playlist-details";
import { PageSkeleton } from "@/Components/loading-skeleton";

const PlaylistLoader = async ({ params }: PageProps<"/playlist/[id]">) => {
  const { id } = await params;
  return <PlaylistDetails id={id} />;
};

const PlaylistPage = (props: PageProps<"/playlist/[id]">) => (
  <Suspense fallback={<PageSkeleton label="Loading playlist…" />}>
    <PlaylistLoader {...props} />
  </Suspense>
);

export default PlaylistPage;
