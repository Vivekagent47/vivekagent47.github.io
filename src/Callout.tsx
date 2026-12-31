import type { ReactNode } from "react";

// Used inside post bodies: <Callout type="info">…</Callout>
export function Callout({ type = "info", children }: { type?: "info" | "warning"; children: ReactNode }) {
  return (
    <aside className={`callout callout-${type}`} role="note">
      {children}
    </aside>
  );
}
