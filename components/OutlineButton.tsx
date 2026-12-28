import type { ReactNode } from "react";

interface OutlineButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  className?: string;
}

export function OutlineButton({
  children,
  onClick,
  type = "button",
  disabled = false,
  loading = false,
  icon,
  className = "",
}: OutlineButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      onClick={onClick}
      className={`inline-grid place-items-center h-control rounded-button border border-primary bg-transparent px-4 text-body font-semibold text-primary transition-colors hover:bg-primary-soft/50 disabled:cursor-not-allowed disabled:opacity-50 ${className}`.trim()}
    >
      <span
        aria-hidden={loading}
        className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-2 ${loading ? "opacity-0" : "opacity-100"}`}
      >
        {icon}
        <span>{children}</span>
      </span>
      {loading ? (
        <span
          aria-label="Loading"
          className="col-start-1 row-start-1 inline-block h-4 w-4 animate-spin rounded-pill border-2 border-primary border-t-transparent"
        />
      ) : null}
    </button>
  );
}
