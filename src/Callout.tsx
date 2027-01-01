import type { ReactNode } from "react";

// Used inside post bodies: <Callout type="info">…</Callout>
export function Callout({ type = "info", children }: { type?: "info" | "warning"; children: ReactNode }) {
  return (
    <div className={`callout callout-${type}`} role="note">
      {children}
    </div>
  );
}
