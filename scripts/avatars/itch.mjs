import { decodeAttr, getText, hostnameOf, safeUrl } from "./common.mjs";

export const name = "itch";

export function parseHandle(url) {
  const host = hostnameOf(url.href);
  if (!host.endsWith(".itch.io")) return null;
  const user = host.slice(0, -".itch.io".length);
  if (!user || user === "www" || user === "itch") return null;
  return user;
}

function fromHtml(html) {
  const patterns = [
    /<img[^>]+(?:class|id)=["'][^"']*avatar[^"']*["'][^>]+src=["']([^"']+)["']/i,
    /<img[^>]+(?:class|id)=["'][^"']*avatar[^"']*["'][^>]+data-lazy_src=["']([^"']+)["']/i,
    /<img[^>]+src=["']([^"']+)["'][^>]+(?:class|id)=["'][^"']*avatar[^"']*["']/i,
    /"avatar_url"\s*:\s*"([^"]+)"/i,
    /"user_avatar"\s*:\s*"([^"]+)"/i,
    /data-user_avatar=["']([^"']+)["']/i,
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (!match) continue;
    let value = decodeAttr(match[1]);
    if (value.startsWith("//")) value = `https:${value}`;
    if (!/^https?:\/\//i.test(value)) continue;
    const url = safeUrl(value);
    if (!url) continue;
    if (!hostnameOf(url.href).endsWith("itch.zone")) continue;
    return url.href;
  }
  return null;
}

export async function extract(url) {
  const user = parseHandle(url);
  if (!user) return { status: "missing", reason: "not an itch.io creator profile URL" };

  const page = await getText(`https://${user}.itch.io/`, {
    headers: { Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8" },
  });

  if (page.status !== 200) {
    return { status: page.status === 404 ? "missing" : "error", reason: `itch.io returned HTTP ${page.status}` };
  }
  if (/Just a moment|cf-browser-verification/i.test(page.text.slice(0, 2000))) {
    return { status: "blocked", reason: "itch.io served a Cloudflare challenge" };
  }

  const avatarUrl = fromHtml(page.text);
  if (avatarUrl) return { status: "ok", avatarUrl, source: "creator profile html" };

  // Note: og:image / twitter:image on itch.io profile pages point to a game cover,
  // not the creator's avatar, so they are intentionally not used here.
  return { status: "missing", reason: "no creator avatar exposed on public profile page" };
}
