import { createLazyRoute, getRouteApi } from "@tanstack/react-router";
import { PostPage } from "../BlogPages";

const api = getRouteApi("/blog/$slug");

function PostRoute() {
  const { meta, Body } = api.useLoaderData();
  return <PostPage meta={meta} Body={Body} />;
}

export const Route = createLazyRoute("/blog/$slug")({ component: PostRoute });
