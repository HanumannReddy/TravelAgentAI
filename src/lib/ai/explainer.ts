import { buildExplanationUserPrompt, EXPLANATION_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { queryOpenAI } from "@/lib/ai/openai";
import type { ScoredTravelOption, TravelIntent } from "@/lib/types";

function fallbackExplanation(intent: TravelIntent, option: ScoredTravelOption) {
  const modeLabel = intent.mode === "any" ? option.mode : intent.mode;
  const reasons = option.matchReasons.slice(0, 2).join(" and ");
  return `${option.operator} ${option.name} is the strongest ${modeLabel} match because it balances ${reasons}. It is especially useful for this route thanks to its ${option.insights.reliabilityNote.toLowerCase()} and ${option.insights.priceHint.toLowerCase()}.`;
}

export async function generateExplanation(intent: TravelIntent, option: ScoredTravelOption) {
  const aiText = await queryOpenAI<string>({
    systemPrompt: EXPLANATION_SYSTEM_PROMPT,
    userPrompt: buildExplanationUserPrompt(intent, option),
  });

  return aiText?.trim() || fallbackExplanation(intent, option);
}
