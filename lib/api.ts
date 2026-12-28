const DEFAULT_TIMEOUT_MS = 60_000;

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;
  readonly isTimeout: boolean;

  constructor(
    status: number,
    body: unknown,
    message: string,
    isTimeout = false
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
    this.isTimeout = isTimeout;
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export function extractErrorMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== "object") {
    return fallback;
  }

  const record = body as Record<string, unknown>;
  const detail = record.detail;
  if (typeof detail === "string" && detail.trim().length > 0) {
    return detail;
  }

  for (const value of Object.values(record)) {
    if (Array.isArray(value) && value.length > 0) {
      const first = value[0];
      if (typeof first === "string" && first.trim().length > 0) {
        return first;
      }
    }
  }

  return fallback;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const {
    method = "GET",
    body,
    token,
    headers = {},
    timeoutMs = DEFAULT_TIMEOUT_MS,
  } = options;

  const requestHeaders: Record<string, string> = {
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (token) {
    requestHeaders["Authorization"] = `Token ${token}`;
  }

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  let response: Response;
  let rawText = "";
  try {
    response = await fetch(path, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    rawText = await response.text();
  } catch (err) {
    const isAbort =
      timedOut || (err instanceof Error && err.name === "AbortError");
    if (isAbort) {
      throw new ApiError(
        0,
        null,
        "The server took too long to respond. Try again.",
        true
      );
    }
    throw new ApiError(
      0,
      null,
      "Cannot reach the server. Check your internet."
    );
  } finally {
    clearTimeout(timeoutId);
  }

  let parsedBody: unknown = null;
  if (rawText.trim().length > 0) {
    try {
      parsedBody = JSON.parse(rawText);
    } catch {
      parsedBody = rawText;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      parsedBody,
      extractErrorMessage(parsedBody, `Server error (${response.status}).`)
    );
  }

  return parsedBody as T;
}
