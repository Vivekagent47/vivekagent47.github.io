import { createLazyRoute } from "@tanstack/react-router";
import { BlogIndex } from "../BlogPages";

export const Route = createLazyRoute("/blog")({ component: BlogIndex });
