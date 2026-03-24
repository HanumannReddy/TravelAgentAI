import { generateExplanation } from "@/lib/ai/explainer";
import type { ScoredTravelOption, TimePreference, TravelIntent, TravelOption } from "@/lib/types";

function normalize(value: number, min: number, max: number, inverse = false) {
  if (max === min) {
    return 1;
  }

  const scaled = (value - min) / (max - min);
  return inverse ? 1 - scaled : scaled;
}

function departureBucket(time: string): TimePreference {
  const hour = Number(time.split(":")[0]);
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

function buildPriceHint(option: TravelOption, medianPrice: number) {
  if (option.price <= medianPrice * 0.9) return "Below market average fare";
  if (option.price >= medianPrice * 1.1) return "Premium fare for stronger comfort or speed";
  return "Fair market pricing";
}

function buildReliabilityNote(option: TravelOption) {
  if (option.reliability >= 4.6) return "Excellent on-time and service reliability";
  if (option.reliability >= 4.2) return "Consistent reliability across recent trips";
  return "Acceptable reliability with some variance";
}

function getWeightProfile(intent: TravelIntent) {
  switch (intent.sortPreference) {
    case "cheapest":
      return { price: 0.42, rating: 0.2, reliability: 0.18, timing: 0.1, duration: 0.1 };
    case "fastest":
      return { price: 0.12, rating: 0.18, reliability: 0.18, timing: 0.14, duration: 0.38 };
    case "reliable":
      return { price: 0.14, rating: 0.16, reliability: 0.42, timing: 0.14, duration: 0.14 };
    default:
      return { price: 0.22, rating: 0.24, reliability: 0.24, timing: 0.12, duration: 0.18 };
  }
}

function getTimingScore(preference: TimePreference, departureTime: string) {
  if (preference === "any") return 1;
  return departureBucket(departureTime) === preference ? 1 : 0.55;
}

function collectReasons(intent: TravelIntent, option: TravelOption, medianPrice: number) {
  const reasons: string[] = [];

  if (intent.travelClass && option.availableClasses.includes(intent.travelClass)) {
    reasons.push(`${intent.travelClass} inventory available`);
  }

  if (intent.timePreference !== "any" && departureBucket(option.departureTime) === intent.timePreference) {
    reasons.push(`${intent.timePreference} departure match`);
  }

  if (option.price <= medianPrice) {
    reasons.push("competitive pricing");
  }

  if (option.rating >= 4.5) {
    reasons.push("top-rated operator");
  }

  if (option.reliability >= 4.5) {
    reasons.push("strong reliability trend");
  }

  if (intent.requiresWifi && option.amenities.some((item) => item.toLowerCase().includes("wifi"))) {
    reasons.push("wifi available");
  }

  if (intent.requiresCharging && option.amenities.some((item) => item.toLowerCase().includes("charging"))) {
    reasons.push("charging points included");
  }

  return reasons.length > 0 ? reasons : ["balanced value", "good timing fit"];
}

export async function rankTravelOptions(intent: TravelIntent, options: TravelOption[]) {
  const prices = options.map((option) => option.price);
  const durations = options.map((option) => option.durationMinutes);
  const medianPrice = [...prices].sort((a, b) => a - b)[Math.floor(prices.length / 2)] ?? 0;
  const weights = getWeightProfile(intent);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const minDuration = Math.min(...durations);
  const maxDuration = Math.max(...durations);

  const scored: ScoredTravelOption[] = await Promise.all(
    options.map(async (option) => {
      const priceScore = normalize(option.price, minPrice, maxPrice, true);
      const ratingScore = option.rating / 5;
      const reliabilityScore = option.reliability / 5;
      const timingScore = getTimingScore(intent.timePreference, option.departureTime);
      const durationScore = normalize(option.durationMinutes, minDuration, maxDuration, true);
      const classBonus = intent.travelClass && option.availableClasses.includes(intent.travelClass) ? 0.06 : 0;
      const wifiBonus = intent.requiresWifi && option.amenities.some((item) => item.toLowerCase().includes("wifi")) ? 0.03 : 0;
      const chargingBonus = intent.requiresCharging && option.amenities.some((item) => item.toLowerCase().includes("charging")) ? 0.02 : 0;

      const score =
        priceScore * weights.price +
        ratingScore * weights.rating +
        reliabilityScore * weights.reliability +
        timingScore * weights.timing +
        durationScore * weights.duration +
        classBonus +
        wifiBonus +
        chargingBonus;

      const matchReasons = collectReasons(intent, option, medianPrice);
      const insights = {
        priceHint: buildPriceHint(option, medianPrice),
        reliabilityNote: buildReliabilityNote(option),
      };

      const recommendation: ScoredTravelOption = {
        ...option,
        score: Number(score.toFixed(4)),
        matchReasons,
        insights,
        explanation: "",
      };

      recommendation.explanation = await generateExplanation(intent, recommendation);
      return recommendation;
    }),
  );

  return scored.sort((a, b) => b.score - a.score);
}
