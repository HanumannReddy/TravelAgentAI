import type { ScoredTravelOption, TravelIntent } from "@/lib/types";

export const INTENT_SYSTEM_PROMPT = `You are an AI travel intent parser for a multimodal travel decision engine.
Return only valid JSON.
Extract:
- source
- destination
- dateLabel
- mode (bus | train | flight | any)
- travelClass
- timePreference (morning | afternoon | evening | night | any)
- sortPreference (cheapest | fastest | best | reliable)
- passengerCount
- maxBudget
- requiresWifi
- requiresCharging
If a field is missing, infer the safest reasonable value.`;

export function buildIntentUserPrompt(query: string) {
  return `Parse this travel request into JSON: ${query}`;
}

export const EXPLANATION_SYSTEM_PROMPT = `You explain why a travel option was selected.
Use concise product language.
Focus on price-value, timing fit, rating, and reliability.
Return only plain text.`;

export function buildExplanationUserPrompt(intent: TravelIntent, option: ScoredTravelOption) {
  return `User intent: ${JSON.stringify(intent)}\nOption: ${JSON.stringify(option)}\nExplain why this is a good recommendation in 2 sentences.`;
}
