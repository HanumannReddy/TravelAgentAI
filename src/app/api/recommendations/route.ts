import { NextResponse } from "next/server";
import { z } from "zod";

import { travelOptions } from "@/data/travel-options";
import { parseTravelIntent } from "@/lib/ai/intent-parser";
import { rankTravelOptions } from "@/lib/ranking";
import { searchTravelOptions } from "@/lib/services/travel-search";
import type { RecommendationResponse } from "@/lib/types";

export const runtime = "nodejs";

const requestSchema = z.object({
  query: z.string().min(5),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsedBody = requestSchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json({ error: "Please enter a more detailed travel query." }, { status: 400 });
    }

    const intent = await parseTravelIntent(parsedBody.data.query);
    const matches = searchTravelOptions(intent);

    if (matches.length === 0) {
      return NextResponse.json(
        { error: "No matching routes found in the sample dataset. Try Hyderabad to Vijayawada or Bengaluru to Hyderabad." },
        { status: 404 },
      );
    }

    const rankedPrimary = await rankTravelOptions(intent, matches);

    const usedPrimary = new Set(rankedPrimary.map((option) => option.id));
    const modePool = travelOptions.filter(
      (option) => !usedPrimary.has(option.id) && (intent.mode === "any" || option.mode === intent.mode),
    );
    const rankedModePool = modePool.length > 0 ? await rankTravelOptions(intent, modePool) : [];

    const usedModePool = new Set([...usedPrimary, ...rankedModePool.map((option) => option.id)]);
    const globalPool = travelOptions.filter((option) => !usedModePool.has(option.id));
    const rankedGlobalPool = globalPool.length > 0 ? await rankTravelOptions(intent, globalPool) : [];

    const ranked = [...rankedPrimary, ...rankedModePool, ...rankedGlobalPool];
    const bestOption = ranked[0];

    if (!bestOption) {
      return NextResponse.json({ error: "No valid recommendations available right now." }, { status: 500 });
    }

    const bestMatches = ranked.slice(0, 5);

    const seen = new Set(bestMatches.map((option) => option.id));
    const alternatives = ranked.filter((option) => !seen.has(option.id)).slice(0, 5);

    if (alternatives.length < 5) {
      const fillers = ranked
        .filter((option) => option.id !== bestOption.id && !alternatives.some((alt) => alt.id === option.id))
        .slice(0, 5 - alternatives.length);
      alternatives.push(...fillers);
    }

    const response: RecommendationResponse = {
      intent,
      bestOption,
      bestMatches,
      alternatives,
      searchedAt: new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch {
    return NextResponse.json({ error: "Unable to process recommendation right now." }, { status: 500 });
  }
}
