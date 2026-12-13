"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/lib/brand";
import { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { EventParticles } from "@/components/events/EventParticles";

export function Hero() {
  const params = useParams();
  const lang = (params.lang as Locale) || "en";
  const dict = getDictionary(lang);
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-surface-dark pb-28 pt-[166px] text-ink-inverse">
      <EventParticles />
      <div className="page-shell relative z-10">
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="eyebrow eyebrow-dark">{dict.hero.badge}</span>
        </motion.div>

        <motion.h1
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.7, delay: 0.08 }}
          className="mt-6 max-w-4xl font-display text-[40px] font-normal leading-[1.04] tracking-[-1.2px] sm:text-[56px] sm:tracking-[-1.7px] lg:text-[72px] lg:leading-[74.88px] lg:tracking-[-2.16px]"
        >
          <span className="block text-ink-inverse">{dict.hero.tagline}</span>
          <span className="mt-2 block font-light text-ink-display-soft">
            {BRAND.tagline}
          </span>
        </motion.h1>

        <motion.p
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.7, delay: 0.16 }}
          className="mt-8 max-w-xl text-[22px] font-light leading-[33px] tracking-[-0.22px] text-ink-inverse-muted"
        >
          {dict.hero.subtitle}
        </motion.p>

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.7, delay: 0.24 }}
          className="mt-10 flex flex-col gap-3 sm:flex-row"
        >
          <Link href={`/${lang}/games/`}>
            <Button size="lg">{dict.hero.ctaPrimary}</Button>
          </Link>
          <Link href={`/${lang}/community/`}>
            <Button size="lg" variant="outline-dark">
              {dict.hero.ctaSecondary}
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
