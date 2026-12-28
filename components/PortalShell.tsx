"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

interface PortalShellProps {
  title: string;
  onSearch?: (value: string) => void;
  searchValue?: string;
  children: ReactNode;
}

export function PortalShell({
  title,
  onSearch,
  searchValue,
  children,
}: PortalShellProps) {
  const { status, token, role, username, logout } = useAuth();
  const router = useRouter();

  const isAuthorized = status === "ready" && Boolean(token) && role === "management";

  useEffect(() => {
    if (status === "ready" && (!token || role !== "management")) {
      router.replace("/login");
    }
  }, [status, token, role, router]);

  if (status === "loading" || !isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span
          role="status"
          aria-label="Loading"
          className="inline-block h-6 w-6 animate-spin rounded-pill border-2 border-primary border-t-transparent"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Sidebar />
      <div className="ml-sidebar-collapsed flex min-h-screen flex-col lg:ml-sidebar">
        <TopBar
          title={title}
          username={username ?? ""}
          onLogout={logout}
          onSearch={onSearch}
          searchValue={searchValue}
        />
        <main
          style={{ maxWidth: "var(--content-max-width)" }}
          className="w-full px-5 pt-6 pb-8 sm:px-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
