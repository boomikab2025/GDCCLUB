"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useParams } from "next/navigation";
import gamesJson from "@/data/games.json";
import { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/button";
import { GameCard } from "@/components/games/GameCard";
import type { Game } from "@/types";

const games = gamesJson as Game[];

export function LatestGames() {
  const params = useParams();
  const lang = (params.lang as Locale) || "en";
  const dict = getDictionary(lang);

  return (
    <section className="band z-10 bg-canvas pb-24 pt-24">
      <div className="page-shell">
        <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow mb-5">{dict.nav.games}</p>
            <h2 className="font-display text-[34px] font-normal leading-[1.1] tracking-[-0.8px] text-ink sm:text-[44px] sm:tracking-[-1.1px]">
              {dict.games.title}
            </h2>
          </div>
          <p className="max-w-md text-[22px] font-light leading-[33px] tracking-[-0.22px] text-ink-body">
            {dict.games.subtitle}
          </p>
        </div>

        {games.length === 0 ? (
          <div className="border border-hairline bg-oat px-6 py-16 text-center sm:px-10">
            <h3 className="font-display text-2xl font-normal tracking-[-0.48px] text-ink">
              {dict.games.comingSoon}
            </h3>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-[21px] text-ink-body">
              {dict.games.comingSoonDesc}
            </p>
            <Link href={`/${lang}/community/`} className="mt-8 inline-flex">
              <Button>{dict.community.title}</Button>
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 overflow-hidden rounded-sm border border-hairline bg-oat md:grid-cols-3">
              {games.slice(0, 3).map((game, index) => (
                <motion.div
                  key={game.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: index * 0.06 }}
                  className="border-hairline md:border-l md:first:border-l-0 [&:not(:first-child)]:border-t md:[&:not(:first-child)]:border-t-0"
                >
                  <GameCard game={game} flush />
                </motion.div>
              ))}
            </div>
            <Link href={`/${lang}/games/`} className="link-mono mt-8">
              {dict.common.viewAll} <span aria-hidden>→</span>
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
