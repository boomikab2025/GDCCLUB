"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function CommunityTeaser() {
  const params = useParams();
  const lang = (params.lang as Locale) || "en";
  const dict = getDictionary(lang);

  return (
    <section className="band z-30 bg-oat px-6 pb-28 pt-24 lg:px-12 lg:pb-32 lg:pt-32">
      <div className="mx-auto grid max-w-page items-end gap-10 lg:grid-cols-2">
        <div>
          <p className="eyebrow mb-6">{dict.nav.community}</p>
          <h2 className="max-w-xl font-display text-[40px] font-normal leading-none tracking-[-1.4px] text-ink sm:text-[64px] lg:text-[80px] lg:tracking-[-2.82px]">
            {dict.community.title}
          </h2>
        </div>
        <div>
          <p className="max-w-md text-[22px] font-light leading-[33px] tracking-[-0.22px] text-ink-body">
            {dict.community.description}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/${lang}/community/`}>
              <Button>{dict.hero.ctaSecondary}</Button>
            </Link>
            <Link href={`/${lang}/about/`}>
              <Button variant="outline">{dict.nav.about}</Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
