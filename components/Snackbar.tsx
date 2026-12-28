"use client";

import { useEffect } from "react";

interface SnackbarProps {
  message: string | null;
  onClose: () => void;
  durationMs?: number;
}

export function Snackbar({
  message,
  onClose,
  durationMs = 4000,
}: SnackbarProps) {
  useEffect(() => {
    if (!message) {
      return;
    }
    const timer = window.setTimeout(onClose, durationMs);
    return () => window.clearTimeout(timer);
  }, [message, onClose, durationMs]);

  if (!message) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-pill bg-primary px-5 py-3 text-small font-medium text-on-primary shadow-card"
    >
      {message}
    </div>
  );
}
