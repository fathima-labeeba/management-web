"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AppTextField } from "@/components/AppTextField";
import { GlassCard } from "@/components/GlassCard";
import { ShieldIcon } from "@/components/icons";
import { PrimaryButton } from "@/components/PrimaryButton";
import { LoginError, useAuth } from "@/lib/auth";

export default function LoginPage() {
  const { status, token, role, login } = useAuth();
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<{ message: string; code?: number } | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [slowNotice, setSlowNotice] = useState(false);

  const isManagementSignedIn =
    status === "ready" && Boolean(token) && role === "management";

  useEffect(() => {
    if (isManagementSignedIn) {
      router.replace("/");
    }
  }, [isManagementSignedIn, router]);

  useEffect(() => {
    if (!submitting) {
      return;
    }
    const timer = window.setTimeout(() => {
      setSlowNotice(true);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [submitting]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) {
      return;
    }

    setError(null);
    setSlowNotice(false);
    setSubmitting(true);

    try {
      await login(username, password);
      router.replace("/");
    } catch (err) {
      if (err instanceof LoginError) {
        setError({ message: err.message, code: err.code });
      } else if (err instanceof Error) {
        setError({ message: err.message });
      } else {
        setError({
          message: "Cannot reach the server. Check your internet.",
        });
      }
      setSubmitting(false);
      setSlowNotice(false);
    }
  }

  if (status === "loading" || isManagementSignedIn) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5 py-8">
        <span
          role="status"
          aria-label="Loading"
          className="inline-block h-6 w-6 animate-spin rounded-pill border-2 border-primary border-t-transparent"
        />
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-8">
      <div className="w-full max-w-md">
        <GlassCard variant="panel" className="p-6">
          <div className="flex items-center gap-2 text-primary">
            <ShieldIcon size={20} className="shrink-0" />
            <span className="text-section-title font-semibold">Guardly</span>
          </div>

          <h1 className="mt-4 text-screen-title font-bold text-text-primary">
            Sign in
          </h1>
          <p className="mt-1 text-body text-text-muted">
            Guardly management portal
          </p>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
            <AppTextField
              label="Username"
              name="username"
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (error) setError(null);
              }}
              autoComplete="username"
              required
              disabled={submitting}
            />

            <AppTextField
              label="Password"
              name="password"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(null);
              }}
              autoComplete="current-password"
              required
              disabled={submitting}
            />

            {error ? (
              <div role="alert" className="flex flex-col gap-1">
                <p className="text-body text-danger">{error.message}</p>
                {error.code !== undefined ? (
                  <p className="text-caption text-text-muted">
                    Error code {error.code}
                  </p>
                ) : null}
                {process.env.NODE_ENV !== "production" &&
                (error.code === 404 || error.code === 500) ? (
                  <p className="text-caption text-text-muted">
                    Check that NEXT_PUBLIC_BACKEND_URL in .env.local points to
                    the Render server, then restart the dev server.
                  </p>
                ) : null}
              </div>
            ) : null}

            <PrimaryButton
              type="submit"
              loading={submitting}
              className="w-full"
            >
              {submitting ? "Signing in" : "Sign in"}
            </PrimaryButton>

            {submitting && slowNotice ? (
              <p className="text-center text-caption text-text-muted">
                The server may take up to a minute to wake up
              </p>
            ) : null}
          </form>
        </GlassCard>
      </div>
    </main>
  );
}
