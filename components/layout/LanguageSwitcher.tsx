"use client";

import { useParams, useRouter, usePathname } from "next/navigation";
import { Locale, i18n } from "@/lib/i18n/config";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@radix-ui/react-dropdown-menu";
import { Globe, Check } from "lucide-react";

const localeNames: Record<Locale, string> = {
  en: "English",
  ta: "தமிழ்",
  hi: "हिन्दी",
  fr: "Français",
};

export function LanguageSwitcher({ tone = "light" }: { tone?: "light" | "dark" }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const currentLang = (params.lang as Locale) || "en";

  const handleLocaleChange = (locale: Locale) => {
    const newPath = pathname.replace(`/${currentLang}`, `/${locale}`);
    router.push(newPath);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={tone === "dark" ? "gap-2 text-ink-inverse hover:bg-white/10" : "gap-2 text-ink hover:bg-black/5"}
        >
          <Globe className="h-4 w-4" />
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.66px] sm:inline">
            {localeNames[currentLang]}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="z-[80] w-48 rounded-sm border border-hairline bg-canvas p-1 text-ink shadow-nav"
      >
        {i18n.locales.map((locale) => (
          <DropdownMenuItem
            key={locale}
            onClick={() => handleLocaleChange(locale)}
            className="flex cursor-pointer items-center justify-between rounded-xs px-3 py-2 text-sm outline-none hover:bg-oat"
          >
            {localeNames[locale]}
            {currentLang === locale && <Check className="h-4 w-4 text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
