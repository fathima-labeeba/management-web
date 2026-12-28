"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDownIcon, LogOutIcon, SearchIcon } from "./icons";

interface TopBarProps {
  title: string;
  username: string;
  onLogout: () => Promise<void> | void;
  onSearch?: (value: string) => void;
  searchValue?: string;
}

function getInitials(username: string): string {
  const trimmed = username.trim();
  if (!trimmed) {
    return "MG";
  }
  const parts = trimmed.split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

export function TopBar({
  title,
  username,
  onLogout,
  onSearch,
  searchValue = "",
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    function handleMouseDown(event: MouseEvent) {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const initials = getInitials(username);

  return (
    <header
      style={{
        background: "var(--glass-bg)",
        backdropFilter: "blur(var(--glass-blur))",
        WebkitBackdropFilter: "blur(var(--glass-blur))",
      }}
      className="sticky top-0 z-20 flex h-topbar items-center justify-between gap-4 border-b border-border px-5 sm:px-8"
    >
      <h1 className="truncate text-page-title font-semibold text-text-primary">
        {title}
      </h1>

      <div className="flex items-center gap-4">
        {onSearch ? (
          <>
            <div className="relative hidden w-80 sm:block">
              <SearchIcon
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                type="search"
                value={searchValue}
                onChange={(e) => onSearch(e.target.value)}
                placeholder="Search accounts"
                aria-label="Search"
                className="h-control w-full rounded-input border border-border bg-input-bg pl-9 pr-3 text-body text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none"
              />
            </div>
            <span
              aria-hidden="true"
              className="hidden h-6 w-px bg-border sm:block"
            />
          </>
        ) : null}

        <div ref={menuContainerRef} className="relative">
          <button
            ref={triggerRef}
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex min-h-11 items-center gap-3 rounded-pill px-2 py-1 transition-colors hover:bg-surface-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pill bg-primary-soft text-chip font-semibold text-primary">
              {initials}
            </span>
            <span className="hidden flex-col items-start text-left sm:flex">
              <span className="text-small font-semibold text-text-primary">
                {username || "Management"}
              </span>
              <span className="text-caption text-text-muted">Management</span>
            </span>
            <ChevronDownIcon size={16} className="shrink-0 text-text-muted" />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              className="glass-card absolute right-0 top-full mt-2 min-w-40 p-1"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  void onLogout();
                }}
                className="flex h-11 w-full items-center gap-2 rounded-nav-item px-3 text-body font-medium text-text-primary transition-colors hover:bg-surface-subtle focus:outline-none focus-visible:bg-surface-subtle"
              >
                <LogOutIcon size={18} className="shrink-0 text-text-muted" />
                <span>Sign out</span>
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
