"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { apiFetch, ApiError, type ApiRequestOptions } from "./api";

const TOKEN_STORAGE_KEY = "guardly_mgmt_token";
const ROLE_STORAGE_KEY = "guardly_mgmt_role";
const USERNAME_STORAGE_KEY = "guardly_mgmt_username";

export type AuthStatus = "loading" | "ready";

export class LoginError extends Error {
  readonly code?: number;

  constructor(message: string, code?: number) {
    super(message);
    this.name = "LoginError";
    this.code = code;
  }
}

interface AuthState {
  token: string | null;
  role: string | null;
  username: string | null;
  status: AuthStatus;
}

interface LoginResponse {
  token: string;
  role: string;
}

interface AuthContextValue extends AuthState {
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

function readStoredSession(): {
  token: string | null;
  role: string | null;
  username: string | null;
} {
  try {
    const token = window.sessionStorage.getItem(TOKEN_STORAGE_KEY);
    const role = window.sessionStorage.getItem(ROLE_STORAGE_KEY);
    const username = window.sessionStorage.getItem(USERNAME_STORAGE_KEY);
    if (!token || !role) {
      return { token: null, role: null, username: null };
    }
    return { token, role, username };
  } catch {
    return { token: null, role: null, username: null };
  }
}

function writeStoredSession(
  token: string,
  role: string,
  username: string
): void {
  try {
    window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    window.sessionStorage.setItem(ROLE_STORAGE_KEY, role);
    window.sessionStorage.setItem(USERNAME_STORAGE_KEY, username);
  } catch {
    // Ignore storage failures so auth still works in restricted environments.
  }
}

function clearStoredSession(): void {
  try {
    window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    window.sessionStorage.removeItem(ROLE_STORAGE_KEY);
    window.sessionStorage.removeItem(USERNAME_STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    token: null,
    role: null,
    username: null,
    status: "loading",
  });

  useEffect(() => {
    const stored = readStoredSession();
    const id = window.setTimeout(() => {
      setState({
        token: stored.token,
        role: stored.role,
        username: stored.username,
        status: "ready",
      });
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const clearSession = useCallback(() => {
    clearStoredSession();
    setState({
      token: null,
      role: null,
      username: null,
      status: "ready",
    });
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const loginPath = "/api/auth/login/";
    let data: unknown;
    try {
      data = await apiFetch<unknown>(loginPath, {
        method: "POST",
        body: { username, password },
      });
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.isTimeout) {
          console.error("Login failed", "timeout", loginPath);
          throw new LoginError("The server took too long to respond. Try again.");
        }
        if (error.status === 0) {
          console.error("Login failed", "network", loginPath);
          throw new LoginError("Cannot reach the server. Check your internet.");
        }
        if (error.status === 400 || error.status === 401) {
          throw new LoginError("Invalid username or password.");
        }

        console.error("Login failed", error.status, loginPath);
        if (error.status === 404) {
          throw new LoginError("The server address was not found.", 404);
        }
        if (error.status === 429) {
          throw new LoginError(
            "Too many attempts. Try again in a few minutes.",
            429
          );
        }
        if (error.status === 500) {
          throw new LoginError(
            "The server had a problem. Try again in a moment.",
            500
          );
        }
        if (
          error.status === 502 ||
          error.status === 503 ||
          error.status === 504
        ) {
          throw new LoginError(
            "The server is starting up. Wait a minute and try again.",
            error.status
          );
        }
        throw new LoginError("Sign in failed. Please try again.", error.status);
      }
      console.error("Login failed", "network", loginPath);
      throw new LoginError("Cannot reach the server. Check your internet.");
    }

    const record =
      data && typeof data === "object"
        ? (data as Partial<LoginResponse>)
        : null;
    const tokenValue = record?.token;
    const roleValue = record?.role;

    if (
      typeof tokenValue !== "string" ||
      tokenValue.trim().length === 0 ||
      typeof roleValue !== "string" ||
      roleValue.trim().length === 0
    ) {
      console.error("Login failed", 200, loginPath);
      throw new LoginError("The server sent an unexpected response.");
    }

    if (roleValue !== "management") {
      try {
        await apiFetch("/api/auth/logout/", {
          method: "POST",
          token: tokenValue,
        });
      } catch {
        // Best effort revocation for non-management login attempts.
      }
      throw new LoginError("This account can't use the management portal.");
    }

    writeStoredSession(tokenValue, roleValue, username);
    setState({
      token: tokenValue,
      role: roleValue,
      username,
      status: "ready",
    });
  }, []);

  const logout = useCallback(async () => {
    const activeToken = state.token;
    if (activeToken) {
      try {
        await apiFetch("/api/auth/logout/", {
          method: "POST",
          token: activeToken,
        });
      } catch {
        // Always clear local session even if server logout fails.
      }
    }
    clearSession();
  }, [state.token, clearSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      login,
      logout,
    }),
    [state, login, logout]
  );

  return (
    <AuthContextInternal.Provider value={{ ...value, clearSession }}>
      {children}
    </AuthContextInternal.Provider>
  );
}

interface InternalAuthContextValue extends AuthContextValue {
  clearSession: () => void;
}

const AuthContextInternal = createContext<InternalAuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContextInternal);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return ctx;
}

export function useApi() {
  const ctx = useContext(AuthContextInternal);
  if (!ctx) {
    throw new Error("useApi must be used within an AuthProvider.");
  }
  const { token, clearSession } = ctx;
  const router = useRouter();

  return useCallback(
    async <T = unknown>(
      path: string,
      options: Omit<ApiRequestOptions, "token"> = {}
    ): Promise<T> => {
      try {
        return await apiFetch<T>(path, { ...options, token });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          clearSession();
          router.replace("/login");
        }
        throw error;
      }
    },
    [token, clearSession, router]
  );
}
