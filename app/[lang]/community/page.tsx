"use client";

import { useParams } from "next/navigation";
import membersJson from "@/data/member.json";
import { MemberCircleGrid, SquircleCard } from "@/components/community/MemberCluster";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale, TeamMember } from "@/types";

const members = membersJson as TeamMember[];

export default function CommunityPage() {
  const params = useParams();
  const lang = (params.lang as Locale) || "en";
  const dict = getDictionary(lang);
  const coordinators = members.filter((member) => member.category === "coordinator");
  const leads = members.filter((member) => member.category === "team-lead");
  const roster = members.filter((member) => member.category === "member");

  return (
    <div className="overflow-x-clip">
      <header className="page-hero">
        <div className="mx-auto max-w-page text-left">
          <p className="eyebrow">{dict.nav.community}</p>
          <h1 className="mt-6 max-w-4xl font-display text-[40px] font-normal leading-[1.04] tracking-[-1.2px] sm:text-[56px] lg:text-[72px] lg:leading-[74.88px] lg:tracking-[-2.16px]">
            {dict.community.title}
          </h1>
          <p className="mt-6 max-w-2xl text-[22px] font-light leading-[33px] tracking-[-0.22px] text-ink-body sm:text-[28px] sm:leading-[42px]">
            {dict.community.description}
          </p>
          <div className="mt-12 h-px bg-hairline" />
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="space-y-20">
          <section aria-labelledby="coordinator-heading">
            {coordinators.length === 0 ? (
              <p className="text-center text-ink-muted">{dict.community.membersComingSoon}</p>
            ) : (
              <div className="flex flex-col items-center gap-8 md:flex-row md:items-start md:justify-between">
                {coordinators[0] ? (
                  <SquircleCard member={coordinators[0]} size="lg" />
                ) : (
                  <div className="w-44 sm:w-52" />
                )}
                <div className="flex min-h-52 w-full flex-1 items-center justify-center border border-hairline bg-oat px-6 py-10 md:mx-6 md:min-h-64">
                  <h2
                    id="coordinator-heading"
                    className="text-center font-display text-3xl font-normal uppercase tracking-[0.12em] text-ink sm:text-4xl"
                  >
                    {dict.community.coordinator}
                  </h2>
                </div>
                {coordinators[1] ? (
                  <SquircleCard member={coordinators[1]} size="lg" />
                ) : (
                  <div className="hidden w-44 sm:w-52 md:block" />
                )}
              </div>
            )}
          </section>

          <section aria-labelledby="team-lead-heading">
            <h2
              id="team-lead-heading"
              className="mb-8 text-center font-display text-2xl font-normal sm:text-[34px]"
            >
              {dict.community.teamLead}
            </h2>
            {leads.length === 0 ? (
              <p className="text-center text-ink-muted">{dict.community.membersComingSoon}</p>
            ) : (
              <div className="flex flex-wrap items-start justify-center gap-8 sm:gap-10">
                {leads.map((member) => (
                  <SquircleCard key={member.id} member={member} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <section aria-labelledby="members-heading" className="pb-24">
        <h2
          id="members-heading"
          className="mb-8 px-4 text-center font-display text-2xl font-normal sm:text-[34px]"
        >
          {dict.community.members}
        </h2>
        {roster.length === 0 ? (
          <p className="text-center text-ink-muted">{dict.community.membersComingSoon}</p>
        ) : (
          <MemberCircleGrid members={roster} />
        )}
      </section>
    </div>
  );
}
