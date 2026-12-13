"use client";

import type { MouseEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { BriefcaseBusiness, Camera, Code2, Mail } from "lucide-react";
import { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import socialLinks from "@/data/social.json";
import { BRAND } from "@/lib/brand";
import { BrandWordmark, Logo } from "./Logo";

const socialItems = [
  { label: "Gmail", href: `mailto:${socialLinks.gmail}`, Icon: Mail },
  { label: "Instagram", href: socialLinks.instagram, Icon: Camera },
  { label: "LinkedIn", href: socialLinks.linkedin, Icon: BriefcaseBusiness },
  { label: "GitHub", href: socialLinks.github, Icon: Code2 },
];

export function Footer() {
  const params = useParams();
  const lang = (params.lang as Locale) || "en";
  const dict = getDictionary(lang);

  const columns = [
    {
      title: dict.footer.links,
      links: [
        { label: dict.nav.games, href: `/${lang}/games/` },
        { label: dict.nav.events, href: `/${lang}/events/` },
        { label: dict.nav.gallery, href: `/${lang}/gallery/` },
      ],
    },
    {
      title: dict.nav.community,
      links: [
        { label: dict.nav.community, href: `/${lang}/community/` },
        { label: dict.nav.about, href: `/${lang}/about/` },
        { label: dict.nav.contact, href: `/${lang}/contact/` },
      ],
    },
  ];

  return (
    <footer className="band relative z-40 bg-surface-raised text-ink-inverse">
      <div className="page-shell py-10 pb-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link
              href={`/${lang}/`}
              className="inline-flex items-center"
              aria-label={`${BRAND.nameLatin} home`}
            >
              <Logo variant="lockup" height={148} tone="dark" />
            </Link>
            <p className="mt-4 max-w-sm font-display text-[15px] leading-[22px] tracking-[-0.01em] text-ink-inverse">
              {BRAND.tagline}
            </p>
            <p className="mt-2 max-w-sm text-[13px] leading-[21px] text-ink-inverse/80">
              {dict.footer.tagline}
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h2 className="mb-4 font-sans text-sm font-semibold tracking-normal text-ink-inverse">
                {column.title}
              </h2>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="motion-footer-link text-[13px] leading-[21px] text-ink-inverse/80 hover:text-ink-inverse"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-6 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] leading-[21px] text-ink-inverse-subtle">
            © {new Date().getFullYear()} <BrandWordmark />. {dict.footer.rights}
          </p>
          <div>
            <h2 className="mb-3 font-sans text-sm font-semibold tracking-normal sm:sr-only">
              {dict.footer.social}
            </h2>
            <div className="flex flex-wrap gap-4">
              {socialItems.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  title={href === "#" ? `${label} (link soon)` : label}
                  className="motion-footer-link text-ink-inverse/80 hover:text-ink-inverse"
                  {...(href !== "#"
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : { onClick: (e: MouseEvent) => e.preventDefault() })}
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
