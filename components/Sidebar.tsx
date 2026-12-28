"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems } from "@/lib/nav";
import { LockIcon, ShieldIcon } from "./icons";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-sidebar-collapsed flex-col border-r border-border bg-sidebar-bg lg:w-sidebar">
      <div className="flex items-center justify-center gap-3 p-6 lg:justify-start">
        <ShieldIcon size={20} className="shrink-0 text-primary" />
        <span className="hidden text-screen-title font-bold text-primary lg:inline">
          Guardly
        </span>
      </div>

      <nav aria-label="Primary" className="flex flex-1 flex-col gap-1 px-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              title={item.label}
              className={`flex h-11 items-center justify-center gap-3 rounded-nav-item px-3 text-body transition-colors lg:justify-start ${
                isActive
                  ? "bg-nav-active font-semibold text-primary"
                  : "font-medium text-text-muted hover:bg-primary-soft/50 hover:text-text-primary"
              }`}
            >
              <Icon size={20} className="shrink-0" />
              <span className="hidden truncate lg:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center justify-center gap-2 border-t border-border p-4 text-caption text-text-muted lg:justify-start">
        <LockIcon size={16} className="shrink-0" />
        <span className="hidden truncate lg:inline">Campus management</span>
      </div>
    </aside>
  );
}
