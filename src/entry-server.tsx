import { prerender } from "react-dom/static";
import App from "./App";

export async function render(): Promise<string> {
  const { prelude } = await prerender(<App />);
  return await new Response(prelude).text();
}
