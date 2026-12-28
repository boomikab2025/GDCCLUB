import { getJson, hostnameOf } from "./common.mjs";

export const name = "discord";

export function parseHandle(url) {
  const host = hostnameOf(url.href);
  if (host !== "discord.com" && host !== "discordapp.com" && host !== "discord.gg") return null;
  const segments = url.pathname.split("/").filter(Boolean);
  if (segments[0]?.toLowerCase() !== "users") return null;
  const id = segments[1]?.replace(/\D/g, "");
  if (!id || id.length < 15) return null;
  return id;
}

export async function extract(url, { env }) {
  const userId = parseHandle(url);
  if (!userId) return { status: "missing", reason: "not a Discord /users/{id} URL" };

  const token = (env.DISCORD_BOT_TOKEN || env.DISCORD_TOKEN || "").trim();
  if (!token) {
    return {
      status: "blocked",
      reason: "Discord avatar lookup requires DISCORD_BOT_TOKEN (user API is authenticated)",
    };
  }

  const api = await getJson(`https://discord.com/api/v10/users/${userId}`, {
    headers: { Authorization: `Bot ${token}` },
  });

  if (api.status === 401 || api.status === 403) {
    return { status: "blocked", reason: `Discord API returned ${api.status} (check DISCORD_BOT_TOKEN)` };
  }
  if (api.status !== 200 || !api.json) {
    return { status: "error", reason: `Discord API returned ${api.status}` };
  }

  const user = api.json;
  if (!user.avatar) {
    return { status: "missing", reason: "user has no custom avatar (Discord default)" };
  }
  const extension = user.avatar.startsWith("a_") ? "gif" : "png";
  const avatarUrl = `https://cdn.discordapp.com/avatars/${userId}/${user.avatar}.${extension}?size=512`;
  return { status: "ok", avatarUrl, source: "Discord API" };
}
