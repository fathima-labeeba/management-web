import type { ReactNode } from "react";

interface GlassCardProps {
  children: ReactNode;
  variant?: "card" | "panel";
  className?: string;
}

export function GlassCard({
  children,
  variant = "card",
  className = "",
}: GlassCardProps) {
  const radiusClass = variant === "panel" ? "rounded-panel" : "rounded-card";

  return (
    <div
      className={`glass-card p-5 ${radiusClass} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
