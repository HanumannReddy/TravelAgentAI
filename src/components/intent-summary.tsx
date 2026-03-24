import { MapPin } from "lucide-react";

import type { TravelIntent } from "@/lib/types";

export function IntentSummary({ intent }: { intent: TravelIntent }) {
  const chips = [
    intent.mode !== "any" ? intent.mode : null,
    intent.travelClass ?? null,
    intent.sortPreference,
    intent.timePreference !== "any" ? intent.timePreference : null,
    intent.maxBudget ? `Under ₹${intent.maxBudget}` : null,
  ].filter(Boolean) as string[];

  return (
    <div className="rounded-xl border border-white/8 bg-[#111b21]/60 p-3">
      <div className="mb-2 flex items-center gap-1.5 text-[10px] uppercase tracking-widest text-[#8696a0]">
        <MapPin className="size-3" /> Intent extracted
      </div>
      <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#e9edef]">
        <span>{intent.source}</span>
        <span className="text-[#00a884]">→</span>
        <span>{intent.destination}</span>
        <span className="ml-auto text-xs font-normal text-[#8696a0]">{intent.dateLabel}</span>
      </div>
      {chips.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <span key={c} className="rounded-full bg-[#2a3942] px-2.5 py-0.5 text-[10px] capitalize text-[#8696a0]">{c}</span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
