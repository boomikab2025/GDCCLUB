export const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export async function request(url, { headers = {}, timeoutMs = 20000, method = "GET" } = {}) {
  return fetch(url, {
    method,
    redirect: "follow",
    headers: {
      "User-Agent": BROWSER_USER_AGENT,
      "Accept-Language": "en-US,en;q=0.9",
      ...headers,
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
}

export async function getText(url, options = {}) {
  const response = await request(url, {
    ...options,
    headers: {
      Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      ...options.headers,
    },
  });
  const text = await response.text();
  return {
    status: response.status,
    contentType: response.headers.get("content-type") ?? "",
    finalUrl: response.url,
    text,
  };
}

export async function getJson(url, options = {}) {
  const response = await request(url, {
    ...options,
    headers: {
      Accept: "application/json,*/*;q=0.8",
      ...options.headers,
    },
  });
  const text = await response.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  return { status: response.status, contentType: response.headers.get("content-type") ?? "", json, text };
}

export function decodeAttr(value) {
  if (!value) return "";
  return value
    .replace(/\\u0026/gi, "&")
    .replace(/\\u003d/gi, "=")
    .replace(/\\u0025/gi, "%")
    .replace(/\\\//g, "/")
    .replace(/&amp;/gi, "&")
    .replace(/&#x26;/gi, "&")
    .replace(/&#38;/g, "&")
    .replace(/&quot;/gi, '"')
    .trim();
}

function readAttribute(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, "i"));
  return match ? decodeAttr(match[1] ?? match[2] ?? "") : "";
}

export function findMeta(html, keys) {
  const wanted = new Set(keys.map((key) => key.toLowerCase()));
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const key = (readAttribute(tag, "property") || readAttribute(tag, "name") || "").toLowerCase();
    if (!wanted.has(key)) continue;
    const content = readAttribute(tag, "content");
    if (content) return content;
  }
  return null;
}

export function findMetaAll(html, keys) {
  const wanted = new Set(keys.map((key) => key.toLowerCase()));
  const values = [];
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  for (const tag of tags) {
    const key = (readAttribute(tag, "property") || readAttribute(tag, "name") || "").toLowerCase();
    if (!wanted.has(key)) continue;
    const content = readAttribute(tag, "content");
    if (content) values.push(content);
  }
  return values;
}

export function detectImageType(buffer, contentType = "") {
  if (!buffer || buffer.length < 32) return null;
  const ct = contentType.toLowerCase();

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { ext: "png", mime: "image/png" };
  }
  const head = buffer.subarray(0, 12).toString("ascii");
  if (head.startsWith("GIF87a") || head.startsWith("GIF89a")) {
    return { ext: "gif", mime: "image/gif" };
  }
  if (buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP") {
    return { ext: "webp", mime: "image/webp" };
  }
  if (ct.startsWith("image/") && !ct.includes("svg")) {
    const ext = ct.includes("png") ? "png" : ct.includes("webp") ? "webp" : ct.includes("gif") ? "gif" : "jpg";
    return { ext, mime: ct.split(";")[0].trim() };
  }
  return null;
}

export async function downloadImage(url, { referer, timeoutMs = 20000 } = {}) {
  const headers = {
    Accept: "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
  };
  if (referer) headers.Referer = referer;

  const response = await request(url, { headers, timeoutMs });
  if (!response.ok) {
    return { ok: false, reason: `download HTTP ${response.status}` };
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.toLowerCase().includes("svg")) {
    return { ok: false, reason: "avatar is an SVG placeholder" };
  }

  const declaredLength = Number(response.headers.get("content-length") ?? "0");
  if (declaredLength > MAX_IMAGE_BYTES) {
    return { ok: false, reason: "image exceeds size limit" };
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length > MAX_IMAGE_BYTES) {
    return { ok: false, reason: "image exceeds size limit" };
  }

  const type = detectImageType(buffer, contentType);
  if (!type) {
    return { ok: false, reason: `not an image (${contentType || "unknown content-type"})` };
  }

  return { ok: true, buffer, ext: type.ext, mime: type.mime, finalUrl: response.url };
}

export function hostnameOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
  } catch {
    return "";
  }
}

export function safeUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol === "http:" || url.protocol === "https:") return url;
  } catch {
    // ignore
  }
  return null;
}

export function buildCookie(value) {
  if (!value) return "";
  const trimmed = value.trim();
  if (trimmed.includes("=")) return trimmed;
  return null;
}
