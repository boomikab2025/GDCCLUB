import { decodeAttr, findMeta, getText, hostnameOf } from "./common.mjs";

export const name = "youtube";

export function parseHandle(url) {
  const host = hostnameOf(url.href);
  if (
    host !== "youtube.com" &&
    host !== "m.youtube.com" &&
    !host.endsWith(".youtube.com")
  ) {
    return null;
  }
  const segments = url.pathname.split("/").filter(Boolean);
  const first = segments[0] ?? "";
  if (first.startsWith("@")) {
    return { handle: first, profileUrl: `https://www.youtube.com/${first}` };
  }
  if (["channel", "c", "user"].includes(first.toLowerCase()) && segments[1]) {
    return {
      handle: `${first}/${segments[1]}`,
      profileUrl: `https://www.youtube.com/${first}/${segments[1]}`,
    };
  }
  return null;
}

function isYouTubeAvatar(url) {
  const host = hostnameOf(url);
  return host.endsWith("googleusercontent.com") || host.endsWith("ytimg.com") || host.endsWith("youtube.com");
}

function fromHtml(html) {
  const candidates = [];
  const og = findMeta(html, ["og:image", "twitter:image"]);
  if (og) candidates.push(og);

  const avatarMatch = html.match(
    /"avatar"\s*:\s*\{\s*"thumbnails"\s*:\s*\[\s*\{\s*"url"\s*:\s*"([^"]+)"/i
  );
  if (avatarMatch) candidates.push(avatarMatch[1]);

  const headerMatch = html.match(/"header"\s*:\s*\{[\s\S]{0,4000}?"url"\s*:\s*"(https:[^"]+)"/i);
  if (headerMatch) candidates.push(headerMatch[1]);

  for (const raw of candidates) {
    const decoded = decodeAttr(raw);
    if (!/^https?:\/\//i.test(decoded) || !isYouTubeAvatar(decoded)) continue;
    return decoded;
  }
  return null;
}

export async function extract(url) {
  const parsed = parseHandle(url);
  if (!parsed) return { status: "missing", reason: "not a YouTube channel/profile URL" };

  // Prefer the canonical channel URL over short youtube.com/@handle?si=... links.
  const page = await getText(parsed.profileUrl, {
    headers: {
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
      Cookie: "CONSENT=YES+cb; SOCS=CAI",
      Referer: "https://www.youtube.com/",
    },
  });

  if (page.status !== 200) {
    return { status: page.status === 404 ? "missing" : "error", reason: `YouTube returned HTTP ${page.status}` };
  }

  const avatarUrl = fromHtml(page.text);
  if (avatarUrl) return { status: "ok", avatarUrl, source: "channel page" };

  return { status: "missing", reason: "no channel avatar found in page html" };
}
