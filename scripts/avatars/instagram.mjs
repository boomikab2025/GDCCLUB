import { decodeAttr, findMeta, getJson, getText, hostnameOf } from "./common.mjs";

export const name = "instagram";

export function parseHandle(url) {
  const host = hostnameOf(url.href);
  if (host !== "instagram.com") return null;
  const segments = url.pathname.split("/").filter(Boolean);
  const reserved = new Set(["p", "reel", "reels", "explore", "stories", "tv", "accounts", "direct"]);
  const username = segments[0];
  if (!username || reserved.has(username.toLowerCase())) return null;
  return username.toLowerCase();
}

function isInstagramCdn(url) {
  const host = hostnameOf(url);
  return (
    host.endsWith("cdninstagram.com") ||
    host.endsWith("fbcdn.net") ||
    host.endsWith("instagram.com")
  );
}

function fromJsonResponse(json) {
  const user = json?.data?.user ?? json?.user ?? json?.graphql?.user;
  if (!user) return null;
  const candidates = [user.profile_pic_url_hd, user.profile_pic_url, user.profile_pic_url_hd_original];
  for (const candidate of candidates) {
    const decoded = decodeAttr(candidate);
    if (decoded && /^https?:\/\//i.test(decoded) && isInstagramCdn(decoded)) return decoded;
  }
  return null;
}

function fromHtml(html) {
  const patterns = [
    /"profile_pic_url_hd"\s*:\s*"([^"]+)"/i,
    /"profile_pic_url"\s*:\s*"([^"]+)"/i,
    /profile_pic_url_hd\\?"\s*:\s*\\?"([^"\\]+)/i,
    /profile_pic_url\\?"\s*:\s*\\?"([^"\\]+)/i,
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (!match) continue;
    const decoded = decodeAttr(match[1]);
    if (decoded && /^https?:\/\//i.test(decoded) && isInstagramCdn(decoded)) return decoded;
  }
  return null;
}

export async function extract(url, { env }) {
  const username = parseHandle(url);
  if (!username) return { status: "missing", reason: "not an Instagram profile URL" };

  const sessionCookie =
    env.INSTAGRAM_COOKIE ||
    (env.INSTAGRAM_SESSIONID ? `sessionid=${env.INSTAGRAM_SESSIONID.trim()}` : "");
  const appHeaders = {
    "X-IG-App-ID": "936619743392459",
    "X-ASBD-ID": "129477",
    "X-IG-WWW-Claim": "0",
    "X-Requested-With": "XMLHttpRequest",
    Referer: `https://www.instagram.com/${username}/`,
    Accept: "*/*",
  };
  if (sessionCookie) appHeaders.Cookie = sessionCookie;

  // Authenticated/public JSON API. This is the reliable path when a session cookie
  // is supplied, because Instagram rate-limits anonymous requests aggressively.
  if (sessionCookie) {
    const api = await getJson(
      `https://www.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`,
      { headers: appHeaders }
    );
    if (api.status === 200 && api.json) {
      const avatarUrl = fromJsonResponse(api.json);
      if (avatarUrl) return { status: "ok", avatarUrl, source: "web_profile_info" };
      if (api.json?.data?.user) {
        return { status: "missing", reason: "account has no profile picture" };
      }
    } else if (api.status === 401 || api.status === 403 || api.status === 429) {
      return {
        status: "blocked",
        reason: `Instagram API returned ${api.status}${sessionCookie ? " (session cookie may be expired)" : ""}`,
      };
    }
  }

  // Public profile HTML fallback (works when the request IP is not rate-limited).
  const pageUrl = `https://www.instagram.com/${encodeURIComponent(username)}/`;
  const page = await getText(pageUrl, {
    headers: {
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Upgrade-Insecure-Requests": "1",
      ...(sessionCookie ? { Cookie: sessionCookie } : {}),
    },
  });

  if (page.status === 429) {
    return {
      status: "blocked",
      reason: "Instagram returned HTTP 429 (set INSTAGRAM_SESSIONID to use the API)",
    };
  }
  if (page.status !== 200) {
    return { status: "error", reason: `Instagram returned HTTP ${page.status}` };
  }
  if (/httpErrorPage|Page Not Found|Sorry, this page isn't available/i.test(page.text.slice(0, 400000))) {
    return {
      status: "blocked",
      reason: "Instagram served a login/error shell (set INSTAGRAM_SESSIONID to use the API)",
    };
  }

  const avatarUrl = fromHtml(page.text);
  if (avatarUrl) return { status: "ok", avatarUrl, source: "profile html" };

  // Last meta check without CDN restriction in case Instagram changes hosts.
  const ogImage = findMeta(page.text, ["og:image", "twitter:image"]);
  if (ogImage && /^https?:\/\//i.test(ogImage)) {
    return { status: "ok", avatarUrl: ogImage, source: "meta image" };
  }

  return { status: "missing", reason: "no profile picture found in profile page" };
}
