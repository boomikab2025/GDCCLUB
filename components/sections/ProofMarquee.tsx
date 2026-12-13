import { BRAND } from "@/lib/brand";

const phrase = `${BRAND.wordmark}  ·  ${BRAND.tagline}  ·  `;

export function ProofMarquee() {
  const track = phrase.repeat(8);

  return (
    <section
      aria-hidden="true"
      className="band z-20 overflow-hidden border-y border-white/40 bg-primary text-ink-inverse"
    >
      <div className="flex h-[196px] items-center pb-12 sm:h-[252px]">
        <div className="flex w-max animate-marquee-wordmark">
          {[0, 1].map((copy) => (
            <p
              key={copy}
              className="shrink-0 font-display text-[72px] font-black uppercase leading-[0.78] tracking-[-4px] sm:text-[120px] lg:text-[172px] lg:tracking-[-8.64px]"
            >
              {track}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
