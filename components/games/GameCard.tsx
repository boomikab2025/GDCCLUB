"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Gamepad2 } from "lucide-react";
import { Game } from "@/types";
import { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

interface GameCardProps {
  game: Game;
  flush?: boolean;
}

export function GameCard({ game, flush = false }: GameCardProps) {
  const params = useParams();
  const lang = (params.lang as Locale) || "en";
  const dict = getDictionary(lang);
  const status = game.status ?? "released";
  const isReleased = status === "released";
  const statusLabel =
    status === "released"
      ? dict.games.released
      : status === "coming-soon"
        ? dict.games.toBeReleased
        : dict.games.inDevelopment;

  return (
    <Link href={`/${lang}/games/${game.slug}/`} className="group block h-full">
      <article
        className={cn(
          "flex h-full flex-col bg-oat text-ink",
          flush ? "p-0" : "rounded-lg border border-hairline"
        )}
      >
        <div className="relative aspect-[2/1] overflow-hidden bg-panel">
          {game.coverImage ? (
            <img
              src={game.coverImage}
              alt={game.title}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center text-ink-muted">
              <Gamepad2 className="mb-2 h-8 w-8" />
            </div>
          )}
          <span className="date-chip absolute bottom-3 left-3">{statusLabel}</span>
        </div>

        <div className="flex flex-1 flex-col px-6 py-6">
          <h3 className="font-display text-2xl font-normal tracking-[-0.48px] text-ink">
            {game.title}
          </h3>
          <p className="mt-3 line-clamp-3 text-sm leading-[21px] text-ink-body">
            {game.description}
          </p>
          <div className="mt-6 flex items-center justify-between gap-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.66px] text-ink-muted">
              {!isReleased
                ? game.releaseYear > 0
                  ? game.releaseYear
                  : "TBA"
                : game.platforms.slice(0, 2).join(" · ")}
            </span>
            <span className="link-mono">
              {dict.games.details} <span aria-hidden>→</span>
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
