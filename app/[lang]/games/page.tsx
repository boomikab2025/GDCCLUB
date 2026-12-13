"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import gamesJson from "@/data/games.json";
import { GameCard } from "@/components/games/GameCard";
import { GameFilters } from "@/components/games/GameFilters";
import { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/button";
import type { Game } from "@/types";

const games = gamesJson as Game[];

export default function GamesPage() {
  const params = useParams();
  const lang = (params.lang as Locale) || "en";
  const dict = getDictionary(lang);

  const [filters, setFilters] = useState({
    genre: "All",
    platform: "All",
    year: "All",
  });

  const filteredGames = useMemo(() => {
    return games.filter((game) => {
      const genreMatch = filters.genre === "All" || game.genre.includes(filters.genre);
      const platformMatch =
        filters.platform === "All" || game.platforms.includes(filters.platform);
      const yearMatch = filters.year === "All" || game.releaseYear.toString() === filters.year;
      return genreMatch && platformMatch && yearMatch;
    });
  }, [filters]);

  return (
    <div>
      <header className="page-hero">
        <div className="mx-auto max-w-page">
          <p className="eyebrow">{dict.nav.games}</p>
          <h1 className="mt-6 max-w-4xl font-display text-[40px] font-normal leading-[1.04] tracking-[-1.2px] text-ink sm:text-[56px] lg:text-[72px] lg:leading-[74.88px] lg:tracking-[-2.16px]">
            {dict.games.title}
          </h1>
          <p className="mt-6 max-w-2xl text-[22px] font-light leading-[33px] tracking-[-0.22px] text-ink-body sm:text-[28px] sm:leading-[42px]">
            {dict.games.subtitle}
          </p>
          <div className="mt-12 h-px bg-hairline" />
        </div>
      </header>

      <div className="page-shell py-16 pb-24">
        {games.length === 0 ? (
          <div className="border border-hairline bg-oat px-6 py-16 text-center">
            <h2 className="font-display text-[34px] font-normal tracking-[-0.68px]">
              {dict.games.comingSoon}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-[21px] text-ink-body">
              {dict.games.comingSoonDesc}
            </p>
            <Link href={`/${lang}/community/`} className="mt-8 inline-flex">
              <Button>{dict.community.title}</Button>
            </Link>
          </div>
        ) : (
          <>
            <GameFilters onFilterChange={setFilters} />

            {filteredGames.length === 0 ? (
              <div className="py-24 text-center text-ink-muted">{dict.common.notFound}</div>
            ) : (
              <div className="grid grid-cols-1 gap-px border border-hairline bg-hairline md:grid-cols-2 lg:grid-cols-3">
                {filteredGames.map((game) => (
                  <GameCard key={game.id} game={game} flush />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
