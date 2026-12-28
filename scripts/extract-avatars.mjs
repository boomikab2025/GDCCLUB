#!/usr/bin/env node
/**
 * Extract non-GitHub profile photos referenced in data/member.json's social links
 * and store them locally under public/images/members/.
 *
 * Usage:
 *   node scripts/extract-avatars.mjs [--force] [--dry-run] [--id 1,2] [--provider instagram] [--concurrency 3]
 *
 * Optional credentials (set in .env / .env.local or shell env):
 *   INSTAGRAM_SESSIONID   Instagram `sessionid` cookie value (or INSTAGRAM_COOKIE full cookie)
 *   LINKEDIN_COOKIE       LinkedIn cookie (e.g. `li_at=...; JSESSIONID=...`)
 *   DISCORD_BOT_TOKEN     Discord bot token (or DISCORD_TOKEN)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { downloadImage } from "./avatars/common.mjs";
import { providerForUrl, providers } from "./avatars/index.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MEMBERS_PATH = path.join(ROOT, "data", "member.json");
const OUTPUT_DIR = path.join(ROOT, "public", "images", "members");

function loadEnvFiles() {
  if (typeof process.loadEnvFile !== "function") return;
  for (const file of [".env.local", ".env"]) {
    const fullPath = path.join(ROOT, file);
    if (!fs.existsSync(fullPath)) continue;
    try {
      process.loadEnvFile(fullPath);
    } catch {
      // Ignore malformed env files; the script can still use process.env directly.
    }
  }
}

function parseArgs(argv) {
  const options = {
    force: false,
    dryRun: false,
    ids: null,
    provider: null,
    concurrency: 3,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--force" || arg === "-f") options.force = true;
    else if (arg === "--dry-run" || arg === "-n") options.dryRun = true;
    else if (arg === "--help" || arg === "-h") options.help = true;
    else if (arg === "--id" || arg === "--ids") {
      const value = argv[++i];
      if (value) options.ids = new Set(value.split(",").map((id) => id.trim()).filter(Boolean));
    } else if (arg.startsWith("--ids=")) {
      options.ids = new Set(arg.slice("--ids=".length).split(",").map((id) => id.trim()).filter(Boolean));
    } else if (arg === "--provider") {
      options.provider = argv[++i]?.toLowerCase() ?? null;
    } else if (arg.startsWith("--provider=")) {
      options.provider = arg.slice("--provider=".length).toLowerCase() || null;
    } else if (arg === "--concurrency") {
      const value = Number(argv[++i]);
      if (Number.isFinite(value) && value > 0) options.concurrency = Math.min(10, Math.floor(value));
    } else if (arg.startsWith("--concurrency=")) {
      const value = Number(arg.slice("--concurrency=".length));
      if (Number.isFinite(value) && value > 0) options.concurrency = Math.min(10, Math.floor(value));
    }
  }
  return options;
}

function printHelp() {
  console.log(`Extract member profile photos from non-GitHub social links.

Options:
  --force, -f            Re-fetch avatars even if member.image is already set
  --dry-run, -n          Resolve and validate images without writing files or member.json
  --id, --ids <list>     Comma-separated member ids to process (e.g. --ids 1,5,14)
  --provider <name>      Only use one provider (${Object.keys(providers).join(", ")})
  --concurrency <n>      Parallel member jobs, 1-10 (default: 3)
  --help, -h             Show this help

Environment variables for providers that require authentication:
  INSTAGRAM_SESSIONID    Instagram sessionid cookie value (or INSTAGRAM_COOKIE)
  LINKEDIN_COOKIE        LinkedIn cookie header (li_at=...; JSESSIONID=...)
  DISCORD_BOT_TOKEN      Discord bot token (or DISCORD_TOKEN)

GitHub avatars are handled automatically in the UI via github.com/<user>.png.`);
}

function removeOldAvatar(id, keepFilename) {
  if (!fs.existsSync(OUTPUT_DIR)) return;
  const prefix = `${id}.`;
  for (const filename of fs.readdirSync(OUTPUT_DIR)) {
    if (!filename.startsWith(prefix) || filename === keepFilename) continue;
    if (/\.(jpe?g|png|webp|gif)$/i.test(filename)) {
      fs.rmSync(path.join(OUTPUT_DIR, filename), { force: true });
    }
  }
}

async function processMember(member, options) {
  const existingImage = member.image || null;
  if (existingImage && !options.force) {
    return {
      id: member.id,
      name: member.name,
      status: "existing",
      message: `already has ${existingImage} (use --force to refresh)`,
    };
  }

  const links = Array.isArray(member.links) ? member.links : [];
  const candidates = [];
  for (const link of links) {
    const href = link?.href;
    if (!href) continue;
    const resolved = providerForUrl(href);
    if (!resolved) continue;
    const providerName = resolved.provider.name;
    if (providerName === "github") continue; // handled by the UI fallback
    if (options.provider && providerName !== options.provider) continue;
    candidates.push({ href, provider: resolved.provider });
  }

  if (candidates.length === 0) {
    return {
      id: member.id,
      name: member.name,
      status: "skipped",
      message: options.provider
        ? `no ${options.provider} link`
        : "no supported non-GitHub social links",
    };
  }

  const failures = [];
  for (const { href, provider } of candidates) {
    let result;
    try {
      result = await provider.extract(new URL(href), { env: process.env });
    } catch (error) {
      result = { status: "error", reason: error?.message || String(error) };
    }

    if (!result || result.status !== "ok" || !result.avatarUrl) {
      failures.push(`${provider.name}: ${result?.reason || "no avatar found"}`);
      continue;
    }

    let download;
    try {
      download = await downloadImage(result.avatarUrl, { referer: href });
    } catch (error) {
      download = { ok: false, reason: error?.message || String(error) };
    }
    if (!download.ok) {
      failures.push(`${provider.name}: ${download.reason}`);
      continue;
    }

    const filename = `${member.id}.${download.ext}`;
    const publicPath = `/images/members/${filename}`;
    if (!options.dryRun) {
      fs.mkdirSync(OUTPUT_DIR, { recursive: true });
      removeOldAvatar(member.id, filename);
      fs.writeFileSync(path.join(OUTPUT_DIR, filename), download.buffer);
      member.image = publicPath;
    }
    return {
      id: member.id,
      name: member.name,
      status: "updated",
      message: `${provider.name} → ${publicPath} (${Math.round(download.buffer.length / 1024)} KB${
        options.dryRun ? ", dry run" : ""
      })`,
    };
  }

  const message = failures.join("; ");
  if (existingImage) {
    return {
      id: member.id,
      name: member.name,
      status: "unchanged",
      message: `kept ${existingImage} (${message})`,
    };
  }
  return {
    id: member.id,
    name: member.name,
    status: "failed",
    message,
  };
}

function logResult(result) {
  if (result.status === "skipped") return;
  const icon =
    result.status === "updated"
      ? "✓"
      : result.status === "existing"
        ? "="
        : result.status === "skipped"
          ? "-"
          : result.status === "unchanged"
            ? "!"
            : "✗";
  console.log(`${icon} [${result.id}] ${result.name}: ${result.message}`);
}

async function main() {
  loadEnvFiles();
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  if (options.provider && !providers[options.provider]) {
    console.error(`Unknown provider "${options.provider}". Available: ${Object.keys(providers).join(", ")}`);
    process.exitCode = 1;
    return;
  }
  if (!fs.existsSync(MEMBERS_PATH)) {
    console.error(`Member data not found: ${MEMBERS_PATH}`);
    process.exitCode = 1;
    return;
  }

  const members = JSON.parse(fs.readFileSync(MEMBERS_PATH, "utf8"));
  if (!Array.isArray(members)) {
    console.error("data/member.json must contain an array");
    process.exitCode = 1;
    return;
  }

  const queue = members.filter((member) => !options.ids || options.ids.has(String(member.id)));
  if (queue.length === 0) {
    console.log("No matching members to process.");
    return;
  }

  console.log(
    `Processing ${queue.length} member(s) with concurrency ${options.concurrency}${
      options.dryRun ? " (dry run)" : ""
    }...`
  );

  const results = new Array(queue.length);
  let cursor = 0;
  const workers = Array.from({ length: Math.min(options.concurrency, queue.length) }, async () => {
    while (true) {
      const index = cursor++;
      if (index >= queue.length) return;
      const result = await processMember(queue[index], options);
      results[index] = result;
      logResult(result);
    }
  });
  await Promise.all(workers);

  const counts = results.reduce((acc, result) => {
    acc[result.status] = (acc[result.status] || 0) + 1;
    return acc;
  }, {});

  if (!options.dryRun && (counts.updated || 0) > 0) {
    fs.writeFileSync(MEMBERS_PATH, `${JSON.stringify(members, null, 2)}\n`, "utf8");
    console.log(`\nUpdated data/member.json (${counts.updated} avatar path(s) written).`);
  }

  console.log(
    `\nSummary: ${counts.updated || 0} updated, ${counts.existing || 0} existing, ${
      counts.failed || 0
    } failed, ${counts.skipped || 0} skipped, ${counts.unchanged || 0} unchanged.`
  );
  if ((counts.failed || 0) > 0) {
    console.log(
      "Some providers require credentials or block server-side scraping. See --help for env vars; the UI keeps the initials/GitHub fallback when no image is available."
    );
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
