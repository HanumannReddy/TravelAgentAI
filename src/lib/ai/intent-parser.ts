import { z } from "zod";

import { buildIntentUserPrompt, INTENT_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { queryOpenAI } from "@/lib/ai/openai";
import type { SortPreference, TimePreference, TravelClass, TravelIntent, TravelMode } from "@/lib/types";
import { formatIntentDate } from "@/lib/utils";

const cities = [
  "Hyderabad",
  "Vijayawada",
  "Bengaluru",
  "Chennai",
  "Mumbai",
  "Delhi",
  "Pune",
  "Visakhapatnam",
  "Warangal",
] as const;

const intentSchema = z.object({
  source: z.string(),
  destination: z.string(),
  dateLabel: z.string().default("today"),
  mode: z.enum(["bus", "train", "flight", "any"]).default("any"),
  travelClass: z
    .enum(["seater", "sleeper", "semi-sleeper", "ac", "non-ac", "economy", "business", "premium"])
    .optional(),
  timePreference: z.enum(["morning", "afternoon", "evening", "night", "any"]).default("any"),
  sortPreference: z.enum(["cheapest", "fastest", "best", "reliable"]).default("best"),
  passengerCount: z.number().int().min(1).default(1),
  maxBudget: z.number().optional(),
  requiresWifi: z.boolean().optional(),
  requiresCharging: z.boolean().optional(),
});

function titleCase(value: string) {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function extractCity(query: string, marker: "from" | "to") {
  const regex = new RegExp(`${marker}\\s+([a-zA-Z\s]+?)(?=\\s+(to|from|on|by|tomorrow|today|tonight|morning|evening|night|for|under|with|$))`, "i");
  const match = query.match(regex);
  if (match?.[1]) {
    return titleCase(match[1].trim());
  }
  return undefined;
}

function detectCityFromList(query: string) {
  return cities.find((city) => query.toLowerCase().includes(city.toLowerCase()));
}

function fallbackParse(query: string): TravelIntent {
  const normalized = query.toLowerCase();
  const source = extractCity(query, "from") ?? detectCityFromList(query) ?? "Hyderabad";
  const destination = extractCity(query, "to") ?? (source === "Hyderabad" ? "Vijayawada" : "Hyderabad");

  const mode: TravelMode | "any" = normalized.includes("flight")
    ? "flight"
    : normalized.includes("train")
      ? "train"
      : normalized.includes("bus")
        ? "bus"
        : "any";

  const travelClass = ([
    "sleeper",
    "semi-sleeper",
    "seater",
    "ac",
    "non-ac",
    "economy",
    "business",
    "premium",
  ] as TravelClass[]).find((item) => normalized.includes(item));

  const timePreference: TimePreference = normalized.includes("night") || normalized.includes("tonight")
    ? "night"
    : normalized.includes("morning")
      ? "morning"
      : normalized.includes("afternoon")
        ? "afternoon"
        : normalized.includes("evening")
          ? "evening"
          : "any";

  const sortPreference: SortPreference = normalized.includes("cheap")
    ? "cheapest"
    : normalized.includes("fastest")
      ? "fastest"
      : normalized.includes("reliable")
        ? "reliable"
        : "best";

  const budgetMatch = normalized.match(/(?:under|below|budget)\s*(?:rs\.?|inr)?\s*(\d{3,5})/i);
  const passengerMatch = normalized.match(/(\d+)\s+(?:passenger|people|persons|travellers|travelers)/i);

  const dateLabel = normalized.includes("day after tomorrow")
    ? "day after tomorrow"
    : normalized.includes("tomorrow")
      ? normalized.includes("night")
        ? "tomorrow night"
        : "tomorrow"
      : normalized.includes("today")
        ? "today"
        : "today";

  return {
    rawQuery: query,
    source,
    destination,
    dateLabel,
    isoDate: formatIntentDate(dateLabel),
    mode,
    travelClass,
    timePreference,
    sortPreference,
    passengerCount: passengerMatch ? Number(passengerMatch[1]) : 1,
    maxBudget: budgetMatch ? Number(budgetMatch[1]) : undefined,
    requiresWifi: normalized.includes("wifi") || normalized.includes("wi-fi"),
    requiresCharging: normalized.includes("charging") || normalized.includes("charger"),
  };
}

export async function parseTravelIntent(query: string): Promise<TravelIntent> {
  const aiResult = await queryOpenAI<z.infer<typeof intentSchema>>({
    systemPrompt: INTENT_SYSTEM_PROMPT,
    userPrompt: buildIntentUserPrompt(query),
    json: true,
  });

  const parsed = intentSchema.safeParse(aiResult);

  if (parsed.success) {
    return {
      rawQuery: query,
      ...parsed.data,
      isoDate: formatIntentDate(parsed.data.dateLabel),
    };
  }

  return fallbackParse(query);
}
