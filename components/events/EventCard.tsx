"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  CalendarDays,
  Gamepad2,
  MapPin,
  Palette,
  Sparkles,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Dictionary, Locale } from "@/types";
import type { ClubEvent } from "@/types/event";
import { EventCountdown } from "./EventCountdown";
import { formatEventDateRange, isEventUpcoming } from "./event-utils";
import { useEventTransition } from "./EventTransitionProvider";

export function EventCard({
  event,
  dict,
  locale,
  index,
  now,
  side = "left",
}: {
  event: ClubEvent;
  dict: Dictionary;
  locale: Locale;
  index: number;
  now: number;
  side?: "left" | "right";
}) {
  const imageRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: imageRef,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [-8, 8]);
  const { openEvent } = useEventTransition();
  const formattedDate = formatEventDateRange(event.date, event.endDate, locale);
  const eventIsUpcoming = isEventUpcoming(event, now);
  const normalizedCategory = event.category.toLowerCase();
  const CategoryIcon: LucideIcon =
    normalizedCategory.split(/[^a-z]+/).includes("art") ||
    normalizedCategory.includes("artwork")
      ? Palette
      : normalizedCategory.includes("tournament") ||
          normalizedCategory.includes("competition")
        ? Trophy
        : normalizedCategory.includes("community") ||
            normalizedCategory.includes("network")
          ? Users
          : Gamepad2;

  return (
    <motion.article
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 18, x: side === "left" ? -28 : 28 }
      }
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.07, 0.28) }}
      className="group overflow-hidden rounded-sm border border-hairline bg-canvas"
    >
      <button
        type="button"
        onClick={() =>
          openEvent(event, imageRef.current?.getBoundingClientRect())
        }
        aria-label={`${dict.events.viewEvent}: ${event.title}`}
        className="flex w-full flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary sm:flex-row"
      >
        <div
          ref={imageRef}
          data-event-image={event.slug}
          className="relative h-32 shrink-0 overflow-hidden bg-oat sm:h-auto sm:min-h-36 sm:w-40"
        >
          {event.coverImage ? (
            <motion.div
              className="absolute -inset-y-3 inset-x-0"
              style={{ y: imageY }}
            >
              <Image
                src={event.coverImage}
                alt={event.title}
                fill
                sizes="(max-width: 640px) 100vw, 160px"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </motion.div>
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 overflow-hidden bg-surface-dark"
            >
              <div className="absolute inset-0 flex items-center justify-center text-ink-inverse-subtle">
                <CategoryIcon
                  className="h-10 w-10"
                  strokeWidth={0.9}
                />
              </div>
              <Sparkles
                aria-hidden="true"
                className="absolute bottom-4 right-4 h-4 w-4 text-ink-inverse-subtle"
              />
            </div>
          )}
          <div className="absolute left-3 top-3">
            <span className="date-chip">
              {eventIsUpcoming ? dict.events.upcoming : dict.events.past}
            </span>
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-2 p-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.66px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              {formattedDate ?? dict.events.dateTba}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
              {event.venue}
            </span>
          </div>
          <h3 className="font-display text-2xl font-normal leading-snug tracking-[-0.48px]">
            {event.title}
          </h3>
          <p className="font-mono text-[11px] uppercase tracking-[0.66px] text-ink-muted">
            {event.category}
          </p>
          <p className="line-clamp-2 text-sm leading-[21px] text-ink-body">
            {event.shortDescription}
          </p>
          {eventIsUpcoming && (
            <EventCountdown
              date={event.date}
              endDate={event.endDate}
              dict={dict}
              locale={locale}
              now={now}
            />
          )}
          <span className="link-mono pt-1">
            {dict.events.viewEvent}
            <span aria-hidden="true">→</span>
          </span>
        </div>
      </button>
    </motion.article>
  );
}
