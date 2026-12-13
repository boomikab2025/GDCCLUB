import Image from "next/image";
import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/brand";

const MARK = { width: 539, height: 732 };
const LOCKUP = { width: 622, height: 994 };

type LogoProps = {
  className?: string;
  /** Pixel height of the logo. Width follows the artwork. */
  height?: number;
  priority?: boolean;
  /** Live wordmark beside the symbol. The full lockup already includes the name. */
  showWordmark?: boolean;
  /** Wordmark size class. */
  wordmarkClassName?: string;
  /** Extra classes for the slogan under the wordmark. */
  taglineClassName?: string;
  tone?: "light" | "dark";
  /** `mark` is the symbol. `lockup` is the full transparent logo. */
  variant?: "mark" | "lockup";
};

export function Logo({
  className,
  height = 36,
  priority = false,
  showWordmark = true,
  wordmarkClassName,
  taglineClassName,
  tone = "light",
  variant = "mark",
}: LogoProps) {
  const lockup = variant === "lockup";
  const frame = lockup ? LOCKUP : MARK;
  const width = Math.round((height * frame.width) / frame.height);
  const src = lockup
    ? tone === "dark"
      ? BRAND.logoLockupOnDark
      : BRAND.logoLockup
    : BRAND.logoSrc;

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src={src}
        alt={lockup || !showWordmark ? BRAND.wordmark : ""}
        width={width}
        height={height}
        priority={priority}
        className="shrink-0 object-contain"
        style={{ height, width }}
        aria-hidden={showWordmark && !lockup}
      />
      {showWordmark && !lockup && (
        <span className="flex flex-col justify-center gap-0.5">
          <span
            className={cn(
              "select-none whitespace-nowrap font-display text-sm font-normal leading-none tracking-[-0.02em]",
              tone === "dark" ? "text-ink-inverse" : "text-ink",
              wordmarkClassName
            )}
          >
            {BRAND.wordmark}
          </span>
          <span
            className={cn(
              "select-none whitespace-nowrap font-display text-[11px] font-normal leading-none tracking-[-0.01em]",
              tone === "dark" ? "text-ink-inverse-muted" : "text-ink-muted",
              taglineClassName
            )}
          >
            {BRAND.tagline}
          </span>
        </span>
      )}
    </span>
  );
}

/** Brand wordmark text alone (no image). */
export function BrandWordmark({ className }: { className?: string }) {
  return (
    <span className={cn("whitespace-nowrap font-display font-normal tracking-[-0.02em]", className)}>
      {BRAND.wordmark}
    </span>
  );
}
