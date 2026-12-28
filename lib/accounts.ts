import { ApiError, extractErrorMessage, type ApiRequestOptions } from "./api";

export type AccountRole = "student" | "admin";

export interface CreateAccountInput {
  role: AccountRole;
  username: string;
  password: string;
  fullName?: string;
  email?: string;
}

export interface CreatedAccount {
  id: number | string;
  username: string;
  full_name: string;
  role: string;
  is_active: boolean;
  date_joined: string;
}

export type CreateAccountField = "username" | "password" | "email" | "full_name" | "role";

export class CreateAccountError extends Error {
  readonly fieldErrors: Partial<Record<CreateAccountField, string>>;
  readonly generalMessage: string | null;

  constructor(
    fieldErrors: Partial<Record<CreateAccountField, string>>,
    generalMessage: string | null = null
  ) {
    super(generalMessage ?? fieldErrors.username ?? fieldErrors.password ?? fieldErrors.email ?? fieldErrors.full_name ?? fieldErrors.role ?? "Could not create the account.");
    this.name = "CreateAccountError";
    this.fieldErrors = fieldErrors;
    this.generalMessage = generalMessage;
  }
}

type AuthenticatedFetch = <T = unknown>(
  path: string,
  options?: Omit<ApiRequestOptions, "token">
) => Promise<T>;

function readFieldMessage(body: unknown, field: string): string | null {
  if (!body || typeof body !== "object") {
    return null;
  }
  const value = (body as Record<string, unknown>)[field];
  if (Array.isArray(value) && value.length > 0) {
    const first = value[0];
    if (typeof first === "string" && first.trim().length > 0) {
      return first;
    }
  }
  if (typeof value === "string" && value.trim().length > 0) {
    return value;
  }
  return null;
}

function readDetailMessage(body: unknown): string | null {
  if (!body || typeof body !== "object") {
    return null;
  }
  const detail = (body as Record<string, unknown>).detail;
  if (typeof detail === "string" && detail.trim().length > 0) {
    return detail;
  }
  return null;
}

function buildFieldErrors(body: unknown): Partial<Record<CreateAccountField, string>> {
  const fields: CreateAccountField[] = ["username", "password", "email", "full_name", "role"];
  const errors: Partial<Record<CreateAccountField, string>> = {};
  for (const field of fields) {
    const message = readFieldMessage(body, field);
    if (message) {
      errors[field] = message;
    }
  }
  return errors;
}

export async function createAccount(
  input: CreateAccountInput,
  api: AuthenticatedFetch
): Promise<CreatedAccount> {
  const body: Record<string, string> = {
    username: input.username,
    password: input.password,
    role: input.role,
  };

  if (input.fullName) {
    body.full_name = input.fullName;
  }
  if (input.email) {
    body.email = input.email;
  }

  try {
    return await api<CreatedAccount>("/api/auth/users/", {
      method: "POST",
      body,
    });
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 0) {
        throw new Error("Cannot reach the server. Check your internet.");
      }
      if (error.status === 403) {
        throw new Error("You don't have permission to create accounts.");
      }
      if (error.status === 400) {
        const fieldErrors = buildFieldErrors(error.body);
        const detail = readDetailMessage(error.body);
        const unmatchedMessage = readFieldMessage(error.body, "role");
        const generalMessage =
          detail ??
          unmatchedMessage ??
          (Object.keys(fieldErrors).length === 0
            ? extractErrorMessage(error.body, "Could not create the account. Please try again.")
            : null);
        throw new CreateAccountError(fieldErrors, generalMessage);
      }
      throw new Error("Could not create the account. Please try again.");
    }

    throw new Error("Could not create the account. Please try again.");
  }
}
