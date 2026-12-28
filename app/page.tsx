"use client";

import { useRouter } from "next/navigation";
import { GlassCard } from "@/components/GlassCard";
import { PortalShell } from "@/components/PortalShell";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useAuth } from "@/lib/auth";

export default function HomePage() {
  const { username } = useAuth();
  const router = useRouter();

  return (
    <PortalShell title="Management dashboard">
      <section className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-welcome font-semibold text-text-primary">
            Welcome back, {username || "management"}
          </h2>
          <p className="mt-1 text-body text-text-muted">
            Create and manage student and admin accounts from the menu.
          </p>
        </div>
        <PrimaryButton onClick={() => router.push("/admins/new")}>
          Create admin account
        </PrimaryButton>
      </section>

      <GlassCard>
        <p className="text-body text-text-muted">
          Account tools will appear here as they are added.
        </p>
      </GlassCard>
    </PortalShell>
  );
}
