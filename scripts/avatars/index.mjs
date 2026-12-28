import * as discord from "./discord.mjs";
import * as instagram from "./instagram.mjs";
import * as itch from "./itch.mjs";
import * as linkedin from "./linkedin.mjs";
import * as youtube from "./youtube.mjs";
import { safeUrl } from "./common.mjs";

export const providers = {
  instagram,
  linkedin,
  discord,
  youtube,
  itch,
};

export function providerForUrl(href) {
  const url = safeUrl(href);
  if (!url) return null;
  for (const provider of Object.values(providers)) {
    let handle = null;
    try {
      handle = provider.parseHandle(url);
    } catch {
      handle = null;
    }
    if (handle) return { provider, handle };
  }
  return null;
}
