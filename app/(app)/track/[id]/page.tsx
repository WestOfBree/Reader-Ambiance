import { Suspense } from "react";
import { notFound } from "next/navigation";
import TrackDetails from "@/Components/track/track-details";
import { PageSkeleton } from "@/Components/loading-skeleton";

const TrackLoader = async ({ params }: PageProps<"/track/[id]">) => {
  const { id } = await params;
  if (!/^[\w-]{11}$/.test(id)) notFound();
  return <TrackDetails id={id} />;
};

const TrackPage = (props: PageProps<"/track/[id]">) => (
  <Suspense fallback={<PageSkeleton label="Loading track…" />}>
    <TrackLoader {...props} />
  </Suspense>
);

export default TrackPage;
