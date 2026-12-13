"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useParams } from "next/navigation";
import { Heart, Sparkles, Target, Users } from "lucide-react";
import { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { Logo } from "@/components/layout/Logo";
import { KineticHeading } from "@/components/KineticHeading";
import { BRAND } from "@/lib/brand";

const ABOUT_HEADLINE = "WHERE IDEAS BECOME PLAYABLE WORLDS.";

export default function AboutPage() {
  const params = useParams();
  const lang = (params.lang as Locale) || "en";
  const dict = getDictionary(lang);
  const shouldReduceMotion = useReducedMotion();

  const values = [
    { icon: Target, ...dict.values.craft },
    { icon: Heart, ...dict.values.players },
    { icon: Sparkles, ...dict.values.curiosity },
    { icon: Users, ...dict.values.community },
  ];

  return (
    <div>
      <header className="page-hero">
        <div className="mx-auto max-w-page">
          <p className="eyebrow">{dict.nav.about}</p>
          <KineticHeading
            text={ABOUT_HEADLINE}
            className="mt-6 text-[40px] font-normal leading-[1.04] tracking-[-1.2px] sm:text-[56px] lg:text-[72px] lg:leading-[74.88px] lg:tracking-[-2.16px]"
          />
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.9,
              delay: shouldReduceMotion ? 0 : 2.3,
              ease: [0.2, 0.8, 0.2, 1],
            }}
            className="mt-6 max-w-3xl text-[22px] font-light leading-[33px] tracking-[-0.22px] text-ink-body sm:text-[28px] sm:leading-[42px]"
          >
            {dict.about.story}
          </motion.p>
          <div className="mt-12 h-px bg-hairline" />
        </div>
      </header>

      <div className="page-shell py-16 pb-24">
        <div className="mb-24 grid items-start gap-12 md:grid-cols-2">
          <div className="rounded-xxl bg-surface-raised p-8 text-ink-inverse shadow-panel sm:p-10">
            <Logo variant="lockup" height={168} tone="dark" />
            <h2 className="mt-8 font-display text-[34px] font-normal leading-[1.05] tracking-[-0.83px] text-ink-inverse sm:text-[42px]">
              {dict.about.locationTitle}
            </h2>
            <p className="mt-4 text-[17px] leading-[29px] text-ink-inverse-muted">
              {dict.about.locationBody}
            </p>
          </div>
          <div className="space-y-6 pt-2 text-[17px] leading-[29px] text-ink-body">
            <p className="font-display text-[22px] leading-[30px] tracking-[-0.22px] text-ink">
              {BRAND.tagline}
            </p>
            <p>{dict.footer.tagline}</p>
            <p>{dict.games.comingSoonDesc}</p>
            <p>{dict.about.teamSoon}</p>
          </div>
        </div>

        <p className="eyebrow mb-5">{dict.about.values}</p>
        <h2 className="mb-10 max-w-xl font-display text-[34px] font-normal tracking-[-0.8px] sm:text-[44px]">
          {dict.about.team}
        </h2>
        <div className="grid border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => (
            <article key={value.title} className="bg-oat px-6 py-8">
              <value.icon className="mb-6 h-6 w-6 text-ink" />
              <h3 className="font-display text-2xl font-normal tracking-[-0.48px]">{value.title}</h3>
              <p className="mt-3 text-sm leading-[21px] text-ink-body">{value.desc}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
