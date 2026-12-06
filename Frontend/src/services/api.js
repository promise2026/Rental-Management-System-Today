const base = new URL(import.meta.env.VITE_API_BASE_URL || "/api/", window.location.origin);
base.pathname = base.pathname.replace(/\/?$/, "/");

function endpoint(path) {
  const url = new URL(path, base);
  if (url.origin === base.origin && url.pathname.startsWith(base.pathname)) return url;

  // DRF can generate internal or HTTP pagination links behind a reverse proxy.
  if (url.pathname.startsWith(base.pathname)) {
    return new URL(url.pathname + url.search, base.origin);
  }
  throw new Error("Unexpected API address.");
}

export async function request(path, { token, body, ...options } = {}) {
  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", `Token ${token}`);
  const multipart = body instanceof FormData;
  if (body !== undefined && !multipart) headers.set("Content-Type", "application/json");
  let response;
  try {
    response = await fetch(endpoint(path), {
      ...options, headers, body: multipart || body === undefined ? body : JSON.stringify(body),
    });
  } catch (cause) {
    if (cause.name === "AbortError") throw cause;
    throw new ApiError("Unable to reach the propertyConnect API.", 0);
  }
  let data = null;
  if (response.headers.get("content-type")?.includes("json")) {
    try {
      data = await response.json();
    } catch {
      throw new ApiError(`The API returned invalid data (${response.status}).`, response.status);
    }
  }
  if (!response.ok || (data === null && response.status !== 204)) {
    const message = data && Object.entries(data).map(([key, value]) =>
      `${["detail", "error", "non_field_errors"].includes(key) ? "" : `${key}: `}${[value].flat().join(", ")}`,
    ).join(" ");
    throw new ApiError(message || `The API returned an unexpected response (${response.status}).`, response.status);
  }
  return data;
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export function pageOf(data) {
  if (Array.isArray(data)) return { results: data, count: data.length, next: null, previous: null };
  if (!Array.isArray(data?.results)) throw new Error("The API returned an invalid list.");
  return data;
}

export async function allPages(api, path, options) {
  const results = [];
  const visited = new Set();
  while (path && !visited.has(path)) {
    visited.add(path);
    const page = pageOf(await api(path, options));
    results.push(...page.results);
    path = page.next;
  }
  return results;
}

export function imageUrl(image) {
  const value = image?.image_url || image?.image;
  if (!value) return "";
  if (value.startsWith("data:image/")) return value;
  const url = new URL(value, base);
  if (url.pathname.startsWith("/media/")) return new URL(url.pathname + url.search, base.origin).href;
  return ["http:", "https:"].includes(url.protocol) ? url.href : "";
}

export const money = (value) => `UGX ${Number(value || 0).toLocaleString("en-UG")}`;
