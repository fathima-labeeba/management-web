"use client";

import { useCallback, useState, type FormEvent } from "react";
import { useApi } from "@/lib/auth";
import { createAccount, CreateAccountError, type AccountRole } from "@/lib/accounts";
import { AppTextField } from "./AppTextField";
import { GlassCard } from "./GlassCard";
import { OutlineButton } from "./OutlineButton";
import { PrimaryButton } from "./PrimaryButton";
import { Snackbar } from "./Snackbar";

interface CreateAccountFormProps {
  role: AccountRole;
  title: string;
  submitLabel: string;
  description?: string;
}

interface FieldErrors {
  username?: string;
  password?: string;
  fullName?: string;
  email?: string;
}

const USERNAME_FIELD_ID = "create-account-username";

const USERNAME_PATTERN = /^[A-Za-z0-9@.+\-_]+$/;

function successMessageForRole(role: AccountRole): string {
  return role === "admin" ? "Admin account created" : "Student account created";
}

export function CreateAccountForm({
  role,
  title,
  submitLabel,
  description,
}: CreateAccountFormProps) {
  const api = useApi();

  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);

  function clearFieldError(field: keyof FieldErrors) {
    setFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function clearGeneralError() {
    if (generalError) {
      setGeneralError(null);
    }
  }

  function resetForm() {
    setUsername("");
    setFullName("");
    setEmail("");
    setPassword("");
    setFieldErrors({});
    setGeneralError(null);
  }

  function focusUsername() {
    window.setTimeout(() => {
      document.getElementById(USERNAME_FIELD_ID)?.focus();
    }, 0);
  }

  const closeSnackbar = useCallback(() => {
    setSnackbarMessage(null);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const trimmedUsername = username.trim();
    const trimmedFullName = fullName.trim();
    const trimmedEmail = email.trim();

    const nextErrors: FieldErrors = {};
    if (!trimmedUsername) {
      nextErrors.username = "Enter a username.";
    } else if (!USERNAME_PATTERN.test(trimmedUsername)) {
      nextErrors.username = "Username can use letters, numbers and @ . + - _ only.";
    }

    if (!password) {
      nextErrors.password = "Enter a temporary password.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      setGeneralError(null);
      return;
    }

    setIsSubmitting(true);
    setGeneralError(null);
    setFieldErrors({});

    try {
      await createAccount(
        {
          role,
          username: trimmedUsername,
          password,
          fullName: trimmedFullName || undefined,
          email: trimmedEmail || undefined,
        },
        api
      );

      resetForm();
      setSnackbarMessage(successMessageForRole(role));
      focusUsername();
    } catch (error) {
      if (error instanceof CreateAccountError) {
        const mappedErrors: FieldErrors = {};
        if (error.fieldErrors.username) {
          mappedErrors.username = error.fieldErrors.username;
        }
        if (error.fieldErrors.password) {
          mappedErrors.password = error.fieldErrors.password;
        }
        if (error.fieldErrors.email) {
          mappedErrors.email = error.fieldErrors.email;
        }
        if (error.fieldErrors.full_name) {
          mappedErrors.fullName = error.fieldErrors.full_name;
        }

        setFieldErrors(mappedErrors);
        setGeneralError(
          error.generalMessage ??
            (Object.keys(mappedErrors).length === 0
              ? "Could not create the account. Please try again."
              : null)
        );
      } else if (error instanceof Error && error.message) {
        setGeneralError(error.message);
      } else {
        setGeneralError("Could not create the account. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <GlassCard variant="panel" className="w-full max-w-xl">
        <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
          <div className="flex flex-col gap-2">
            <h2 className="text-section-title font-semibold text-text-primary">{title}</h2>
            {description ? (
              <p className="text-body text-text-muted">{description}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-4">
            <AppTextField
              id={USERNAME_FIELD_ID}
              label="Username"
              name="username"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
                clearFieldError("username");
                clearGeneralError();
              }}
              type="text"
              autoComplete="off"
              required
              disabled={isSubmitting}
              error={fieldErrors.username}
            />

            <AppTextField
              label="Full name"
              name="fullName"
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value);
                clearFieldError("fullName");
                clearGeneralError();
              }}
              type="text"
              autoComplete="off"
              disabled={isSubmitting}
              error={fieldErrors.fullName}
            />

            <AppTextField
              label="Email"
              name="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearFieldError("email");
                clearGeneralError();
              }}
              type="email"
              autoComplete="off"
              disabled={isSubmitting}
              error={fieldErrors.email}
            />

            <div className="flex flex-col gap-2">
              <AppTextField
                label="Temporary password"
                name="password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearFieldError("password");
                  clearGeneralError();
                }}
                type="password"
                autoComplete="new-password"
                required
                disabled={isSubmitting}
                error={fieldErrors.password}
              />
              <p className="text-caption text-text-muted">
                Share the password privately. It will not be shown again.
              </p>
            </div>
          </div>

          {generalError ? (
            <p className="text-small text-danger" role="alert">
              {generalError}
            </p>
          ) : null}

          <div className="grid grid-cols-2 gap-3 self-end">
            <OutlineButton
              type="button"
              onClick={() => {
                resetForm();
                focusUsername();
              }}
              disabled={isSubmitting}
              className="w-full"
            >
              Clear
            </OutlineButton>
            <PrimaryButton
              type="submit"
              loading={isSubmitting}
              disabled={isSubmitting}
              className="w-full"
            >
              {submitLabel}
            </PrimaryButton>
          </div>
        </form>
      </GlassCard>

      <Snackbar message={snackbarMessage} onClose={closeSnackbar} />
    </>
  );
}
