"use client";

import { useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface GameFiltersProps {
  onFilterChange: (filters: { genre: string; platform: string; year: string }) => void;
}

const genres = ["All", "Horror", "Sci-Fi", "Adventure", "Action", "RPG", "Cyberpunk", "Narrative", "Racing", "Indie"];
const platforms = ["All", "PC", "PlayStation 5", "Xbox Series X", "Nintendo Switch", "iOS", "Android"];
const years = ["All", "2024", "2023", "2022", "2021"];

function FilterChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-7 rounded-xs px-3 font-mono text-[11px] uppercase tracking-[0.66px]",
        active ? "bg-surface-dark text-ink-inverse" : "text-ink-muted hover:text-ink"
      )}
    >
      {label}
    </button>
  );
}

export function GameFilters({ onFilterChange }: GameFiltersProps) {
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [selectedPlatform, setSelectedPlatform] = useState("All");
  const [selectedYear, setSelectedYear] = useState("All");
  const [isOpen, setIsOpen] = useState(false);

  const handleChange = (type: string, value: string) => {
    const newFilters = {
      genre: type === "genre" ? value : selectedGenre,
      platform: type === "platform" ? value : selectedPlatform,
      year: type === "year" ? value : selectedYear,
    };

    if (type === "genre") setSelectedGenre(value);
    if (type === "platform") setSelectedPlatform(value);
    if (type === "year") setSelectedYear(value);

    onFilterChange(newFilters);
  };

  const clearFilters = () => {
    setSelectedGenre("All");
    setSelectedPlatform("All");
    setSelectedYear("All");
    onFilterChange({ genre: "All", platform: "All", year: "All" });
  };

  const activeCount = [selectedGenre, selectedPlatform, selectedYear].filter((value) => value !== "All").length;

  return (
    <div className="mb-8">
      <div className="mb-4 flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => setIsOpen(!isOpen)} className="gap-2">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {activeCount > 0 && <span className="font-mono text-[11px]">{activeCount}</span>}
        </Button>

        {activeCount > 0 && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="gap-1 text-ink-muted">
            <X className="h-3 w-3" /> Clear
          </Button>
        )}
      </div>

      {isOpen && (
        <div className="space-y-4 rounded-sm border border-hairline-control bg-surface-card p-[3px] text-ink-inverse">
          {(
            [
              ["Genre", genres, selectedGenre, "genre"],
              ["Platform", platforms, selectedPlatform, "platform"],
              ["Year", years, selectedYear, "year"],
            ] as const
          ).map(([label, options, selected, type]) => (
            <div key={label} className="px-3 py-2">
              <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.66px] text-ink-inverse-subtle">
                {label}
              </p>
              <div className="flex flex-wrap gap-1">
                {options.map((option) => (
                  <FilterChip
                    key={option}
                    label={option}
                    active={selected === option}
                    onClick={() => handleChange(type, option)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
