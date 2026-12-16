import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

const Redirector = async () => {
  redirect((await getSession()) ? "/browse" : "/login");
};

const Home = () => (
  <Suspense>
    <Redirector />
  </Suspense>
);

export default Home;
