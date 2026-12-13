"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";
import { BRAND } from "@/lib/brand";
import { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const shouldReduceMotion = useReducedMotion();
  const params = useParams();
  const pathname = usePathname();
  const lang = (params.lang as Locale) || "en";
  const dict = getDictionary(lang);
  const isHome = pathname === `/${lang}` || pathname === `/${lang}/`;
  const dark = isHome && !scrolled && !isOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { label: dict.nav.home, href: `/${lang}/` },
    { label: dict.nav.games, href: `/${lang}/games/` },
    { label: dict.nav.events, href: `/${lang}/events/` },
    { label: dict.nav.gallery, href: `/${lang}/gallery/` },
    { label: dict.nav.community, href: `/${lang}/community/` },
    { label: dict.nav.about, href: `/${lang}/about/` },
    { label: dict.nav.contact, href: `/${lang}/contact/` },
  ];

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 px-3 sm:px-6">
      <motion.nav
        initial={shouldReduceMotion ? false : { y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
        className={cn(
          "pointer-events-auto mx-auto flex h-14 max-w-page items-center justify-between rounded-lg px-2",
          dark
            ? "border border-white/10 bg-surface-nav text-ink-inverse shadow-nav-dark"
            : "border border-ink/10 bg-canvas/55 text-ink shadow-nav backdrop-blur-md"
        )}
      >
        <Link
          href={`/${lang}/`}
          className="flex shrink-0 items-center pl-2"
          aria-label={`${BRAND.nameLatin} home`}
        >
          <Logo
            height={40}
            priority
            tone={dark ? "dark" : "light"}
            taglineClassName="lg:hidden min-[1440px]:inline"
          />
        </Link>

        <div className="hidden items-center lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "motion-nav-link px-3 text-sm",
                dark ? "text-ink-inverse hover:text-white" : "text-ink"
              )}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-2 pr-1 lg:flex">
          <LanguageSwitcher tone={dark ? "dark" : "light"} />
          <Link href={`/${lang}/games/`}>
            <Button size="sm">{dict.nav.cta}</Button>
          </Link>
        </div>

        <button
          className="motion-button rounded-sm p-2 lg:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </motion.nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="pointer-events-auto mx-auto mt-2 max-w-page rounded-lg border border-hairline bg-canvas p-3 text-ink shadow-nav"
          >
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className="block rounded-sm px-3 py-2 text-sm hover:bg-oat"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center justify-between border-t border-hairline px-1 pt-3">
              <LanguageSwitcher />
              <Link href={`/${lang}/games/`} onClick={() => setIsOpen(false)}>
                <Button size="sm">{dict.nav.cta}</Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
