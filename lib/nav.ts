import type { ComponentType } from "react";
import { DashboardIcon } from "@/components/icons";

export interface NavItem {
  label: string;
  href: string;
  icon: ComponentType<{ size?: 16 | 18 | 20; className?: string }>;
}

// Each subsequent page task adds its own entry here (Accounts, Add student,
// Add admin, Face registration).
export const navItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/",
    icon: DashboardIcon,
  },
];
