import { decodeAttr, findMeta, getText, hostnameOf } from "./common.mjs";

export const name = "linkedin";

export function parseHandle(url) {
  const host = hostnameOf(url.href);
  if (host !== "linkedin.com" && !host.endsWith(".linkedin.com")) return null;
  const segments = url.pathname.split("/").filter(Boolean);
  if (segments[0]?.toLowerCase() !== "in") return null;
  const slug = segments[1];
  if (!slug) return null;
  return decodeURIComponent(slug).toLowerCase();
}

function isLinkedInMedia(url) {
  const host = hostnameOf(url);
  return host.endsWith("licdn.com") || host.endsWith("linkedin.com");
}

function extractFromHtml(html) {
  const candidates = [];

  for (const key of ["og:image", "twitter:image"]) {
    const value = findMeta(html, [key]);
    if (value) candidates.push(value);
  }

  const regexes = [
    /"profilePicture"\s*:\s*\{\s*"[^"]*"\s*:\s*"([^"]+)"/i,
    /"profilePictureDisplayImage(?:ReferenceResolutionResult)?"\s*:\s*"([^"]+)"/i,
    /"displayImage"\s*:\s*"([^"]+)"/i,
    /"image"\s*:\s*\{"@type"\s*:\s*"ImageObject"\s*,\s*"url"\s*:\s*"([^"]+)"/i,
    /https:\/\/media\.licdn\.com\/dms\/image\/[^"'\s\\]+/i,
  ];
  for (const pattern of regexes) {
    const match = html.match(pattern);
    if (match) candidates.push(match[1] ?? match[0]);
  }

  for (const raw of candidates) {
    const decoded = decodeAttr(raw);
    if (!/^https?:\/\//i.test(decoded)) continue;
    if (!isLinkedInMedia(decoded)) continue;
    if (/ghost|default|placeholder/i.test(decoded)) continue;
    return decoded;
  }
  return null;
}

export async function extract(url, { env }) {
  const slug = parseHandle(url);
  if (!slug) return { status: "missing", reason: "not a LinkedIn /in/ profile URL" };

  const cookie = (env.LINKEDIN_COOKIE || "").trim();
  const headers = {
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    Referer: "https://www.linkedin.com/",
    "Upgrade-Insecure-Requests": "1",
  };
  if (cookie) {
    headers.Cookie = cookie.includes("=") ? cookie : `li_at=${cookie}`;
  }

  const profileUrl = `https://www.linkedin.com/in/${encodeURIComponent(slug)}/`;
  const page = await getText(profileUrl, { headers });

  if (page.status === 401 || page.status === 403 || page.status === 999 || page.status === 429) {
    return {
      status: "blocked",
      reason: `LinkedIn returned HTTP ${page.status}${
        cookie ? " (LINKEDIN_COOKIE may be expired)" : " (set LINKEDIN_COOKIE for authenticated HTML)"
      }`,
    };
  }
  if (page.status !== 200) {
    return { status: "error", reason: `LinkedIn returned HTTP ${page.status}` };
  }
  if (/authwall|sign in to view|Join LinkedIn/i.test(page.text.slice(0, 5000))) {
    return {
      status: "blocked",
      reason: "LinkedIn served an auth wall (set LINKEDIN_COOKIE)",
    };
  }

  const avatarUrl = extractFromHtml(page.text);
  if (avatarUrl) return { status: "ok", avatarUrl, source: "public profile html" };

  return { status: "missing", reason: "no profile photo found in profile html" };
}
