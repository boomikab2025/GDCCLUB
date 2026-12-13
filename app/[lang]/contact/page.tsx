"use client";

import { useParams } from "next/navigation";
import { BriefcaseBusiness, Camera, Code2, Mail } from "lucide-react";
import { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import socialLinks from "@/data/social.json";

const platforms = [
  { label: "Gmail", href: `mailto:${socialLinks.gmail}`, Icon: Mail },
  { label: "Instagram", href: socialLinks.instagram, Icon: Camera },
  { label: "LinkedIn", href: socialLinks.linkedin, Icon: BriefcaseBusiness },
  { label: "GitHub", href: socialLinks.github, Icon: Code2 },
];

export default function ContactPage() {
  const params = useParams();
  const lang = (params.lang as Locale) || "en";
  const dict = getDictionary(lang);

  return (
    <div>
      <header className="page-hero">
        <div className="mx-auto max-w-page">
          <p className="eyebrow">{dict.nav.contact}</p>
          <h1 className="mt-6 max-w-4xl font-display text-[40px] font-normal leading-[1.04] tracking-[-1.2px] text-ink sm:text-[56px] lg:text-[72px] lg:leading-[74.88px] lg:tracking-[-2.16px]">
            {dict.contact.title}
          </h1>
          <p className="mt-6 max-w-2xl text-[22px] font-light leading-[33px] tracking-[-0.22px] text-ink-body sm:text-[28px] sm:leading-[42px]">
            {dict.contact.subtitle}
          </p>
          <div className="mt-12 h-px bg-hairline" />
        </div>
      </header>

      <div className="page-shell py-16 pb-24">
        <p className="font-mono text-[11px] uppercase tracking-[0.66px] text-ink-muted">
          {dict.contact.findUs}
        </p>
        <p className="mt-3 max-w-xl text-sm text-ink-body">{dict.contact.socialsHint}</p>
        <ul className="mt-8 border-t border-hairline">
          {platforms.map(({ label, href, Icon }) => {
            const ready = href !== "#";
            const row = (
              <>
                <span className="flex items-center gap-4">
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="font-display text-2xl font-normal tracking-[-0.48px] text-ink-body">
                    {label}
                  </span>
                </span>
                <span className="link-mono">
                  {ready ? label : dict.common.comingSoon} <span aria-hidden>→</span>
                </span>
              </>
            );

            return (
              <li key={label} className="border-b border-hairline">
                {ready ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    {row}
                  </a>
                ) : (
                  <div className="flex flex-col gap-4 py-5 opacity-70 sm:flex-row sm:items-center sm:justify-between">
                    {row}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
