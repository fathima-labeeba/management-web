const rawBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL?.trim();

if (!rawBackendUrl) {
  throw new Error(
    "NEXT_PUBLIC_BACKEND_URL is not set. Add it to .env.local locally and to Vercel Project Settings as https://<your-django-backend-host> (no trailing slash)."
  );
}

let parsedUrl: URL;
try {
  parsedUrl = new URL(rawBackendUrl);
} catch {
  throw new Error(
    "NEXT_PUBLIC_BACKEND_URL must be a valid http:// or https:// URL, for example https://your-guardly-backend.onrender.com (no trailing slash)."
  );
}

if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
  throw new Error(
    "NEXT_PUBLIC_BACKEND_URL must start with https:// or http://, for example https://your-guardly-backend.onrender.com."
  );
}

export const BACKEND_URL = rawBackendUrl.replace(/\/+$/, "");
