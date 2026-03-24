import {
  ArrowUpRight,
  BusFront,
  Clock3,
  IndianRupee,
  MapPin,
  Plane,
  ShieldCheck,
  Star,
  Train,
} from "lucide-react";

import type { ScoredTravelOption } from "@/lib/types";
import { cn, minutesToDuration } from "@/lib/utils";

const ModeIcon = ({ mode }: { mode: string }) => {
  if (mode === "train") return <Train className="size-3.5" />;
  if (mode === "flight") return <Plane className="size-3.5" />;
  return <BusFront className="size-3.5" />;
};

const ScoreBadge = ({ score }: { score: number }) => {
  const pct = Math.round(score * 100);
  const color = pct >= 80 ? "text-[#00a884]" : pct >= 60 ? "text-amber-400" : "text-[#8696a0]";
  return (
    <div className="flex flex-col items-end">
      <span className="text-[10px] uppercase tracking-widest text-[#8696a0]">Score</span>
      <span className={`text-2xl font-bold tabular-nums ${color}`}>{pct}</span>
    </div>
  );
};

interface RecommendationCardProps {
  option: ScoredTravelOption;
  emphasis?: "best" | "alternative";
}

export function RecommendationCard({ option, emphasis = "alternative" }: RecommendationCardProps) {
  const isBest = emphasis === "best";

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-0.5",
        isBest
          ? "border-[#00a884]/35 bg-gradient-to-br from-[#00a884]/8 via-[#182229] to-[#182229] shadow-[0_0_28px_-8px_rgba(0,168,132,0.35)]"
          : "border-white/8 bg-[#182229] hover:border-white/15",
      )}
    >
      {/* Card header */}
      <div className={cn("flex items-center justify-between px-4 py-3 sm:px-5", isBest ? "border-b border-[#00a884]/20" : "border-b border-white/6")}>
        <div className="flex items-center gap-2.5">
          <div className={cn("flex size-8 items-center justify-center rounded-xl", isBest ? "bg-[#00a884]/15 text-[#00a884]" : "bg-white/6 text-[#8696a0]") }>
            <ModeIcon mode={option.mode} />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#e9edef] leading-tight">{option.operator}</p>
            <p className="text-xs text-[#8696a0]">{option.name}</p>
          </div>
        </div>
        <ScoreBadge score={option.score} />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4 sm:p-4">
        <div className="rounded-xl bg-white/4 p-3">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#8696a0]">
            <Clock3 className="size-3" /> Timing
          </div>
          <p className="text-sm font-semibold text-[#e9edef]">{option.departureTime} → {option.arrivalTime}</p>
          <p className="text-[11px] text-[#8696a0]">{minutesToDuration(option.durationMinutes)}</p>
        </div>

        <div className="rounded-xl bg-white/4 p-3">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#8696a0]">
            <IndianRupee className="size-3" /> Price
          </div>
          <p className="text-sm font-semibold text-[#e9edef]">₹{option.price.toLocaleString("en-IN")}</p>
          <p className="text-[11px] text-[#8696a0]">{option.insights.priceHint}</p>
        </div>

        <div className="rounded-xl bg-white/4 p-3">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#8696a0]">
            <Star className="size-3" /> Rating
          </div>
          <p className="text-sm font-semibold text-[#e9edef]">{option.rating.toFixed(1)} / 5</p>
          <p className="text-[11px] text-[#8696a0]">{option.matchReasons[0]}</p>
        </div>

        <div className="rounded-xl bg-white/4 p-3">
          <div className="mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#8696a0]">
            <ShieldCheck className="size-3" /> Reliability
          </div>
          <p className="text-sm font-semibold text-[#e9edef]">{option.reliability.toFixed(1)} / 5</p>
          <p className="text-[11px] text-[#8696a0] leading-tight">{option.insights.reliabilityNote}</p>
        </div>
      </div>

      {/* Why selected */}
      <div className="border-t border-white/6 px-4 py-3 sm:px-5">
        <p className="mb-1 text-[10px] uppercase tracking-widest text-[#8696a0]">Why selected</p>
        <p className="text-xs leading-5 text-[#d1d7db] sm:text-[13px]">{option.explanation}</p>
      </div>

      {/* Tags + CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/6 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap gap-1.5">
          {option.matchReasons.map((r) => (
            <span key={r} className="rounded-full bg-white/6 px-2.5 py-0.5 text-[10px] text-[#8696a0]">{r}</span>
          ))}
        </div>
        <a
          href={option.affiliateUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 rounded-xl bg-[#00a884] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#008069]"
        >
          Book now <ArrowUpRight className="size-3.5" />
        </a>
      </div>

      {/* Boarding info */}
      <div className="border-t border-white/6 bg-white/2 px-4 py-2 sm:px-5">
        <div className="flex items-center gap-1.5 text-[11px] text-[#8696a0]">
          <MapPin className="size-3 shrink-0" />
          <span>{option.boardingPoint} → {option.droppingPoint}</span>
          <span className="ml-auto">{option.availableSeats} seats left</span>
        </div>
      </div>
    </div>
  );
}
