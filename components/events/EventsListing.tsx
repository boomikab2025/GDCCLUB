"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types";
import type { ClubEvent } from "@/types/event";
import { EventSection } from "./EventSection";
import { useEventTransition } from "./EventTransitionProvider";
import { splitEvents } from "./event-utils";

export function EventsListing({
  events,
  now: initialNow,
}: {
  events: ClubEvent[];
  now: number;
}) {
  const params = useParams<{ lang: string }>();
  const locale = params.lang as Locale;
  const dict = getDictionary(locale);
  const reduceMotion = useReducedMotion();
  const [now, setNow] = useState(initialNow);
  const { isListingTransitioning } = useEventTransition();
  const sections = splitEvents(events, now);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: isListingTransitioning ? 0.18 : 1 }}
      transition={{ duration: reduceMotion ? 0.12 : 0.68 }}
      className="relative isolate overflow-hidden"
    >
      <header className="page-hero" aria-labelledby="events-title">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="mx-auto w-full max-w-page"
        >
          <p className="eyebrow">GDCVITC</p>
          <h1
            id="events-title"
            className="mt-6 max-w-4xl font-display text-[40px] font-normal leading-[1.04] tracking-[-1.2px] sm:text-[56px] lg:text-[72px] lg:leading-[74.88px] lg:tracking-[-2.16px]"
          >
            {dict.events.title}
          </h1>
          <p className="mt-6 max-w-2xl text-[22px] font-light leading-[33px] tracking-[-0.22px] text-ink-body sm:text-[28px] sm:leading-[42px]">
            {dict.events.description}
          </p>
          <div className="mt-12 h-px bg-hairline" />
        </motion.div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-16 pb-24 sm:px-6 lg:px-8">
        <EventSection
          groups={[
            {
              id: "upcoming-events",
              title: dict.events.upcoming,
              emptyMessage: dict.events.noUpcoming,
              events: sections.upcoming,
            },
            {
              id: "past-events",
              title: dict.events.past,
              emptyMessage: dict.events.noPast,
              events: sections.past,
            },
          ]}
          dict={dict}
          locale={locale}
          now={now}
        />
      </div>
      </motion.div>
  );
}
