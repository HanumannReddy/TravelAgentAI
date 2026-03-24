import { travelOptions } from "@/data/travel-options";
import type { TravelIntent, TravelOption } from "@/lib/types";

function normalizeCity(value: string) {
  return value.trim().toLowerCase();
}

function matchesAmenities(intent: TravelIntent, option: TravelOption) {
  if (intent.requiresWifi && !option.amenities.some((item) => item.toLowerCase().includes("wifi"))) {
    return false;
  }

  if (intent.requiresCharging && !option.amenities.some((item) => item.toLowerCase().includes("charging"))) {
    return false;
  }

  return true;
}

export function searchTravelOptions(intent: TravelIntent) {
  const routeMatches = travelOptions.filter((option) => {
    const routeOk =
      normalizeCity(option.source) === normalizeCity(intent.source) &&
      normalizeCity(option.destination) === normalizeCity(intent.destination);

    const modeOk = intent.mode === "any" ? true : option.mode === intent.mode;
    const classOk = intent.travelClass ? option.availableClasses.includes(intent.travelClass) : true;
    const budgetOk = intent.maxBudget ? option.price <= intent.maxBudget : true;
    const seatOk = option.availableSeats >= intent.passengerCount;

    return routeOk && modeOk && classOk && budgetOk && seatOk && matchesAmenities(intent, option);
  });

  if (routeMatches.length > 0) {
    return routeMatches;
  }

  return travelOptions.filter((option) => {
    const sourceOk = normalizeCity(option.source) === normalizeCity(intent.source);
    const destinationOk = normalizeCity(option.destination) === normalizeCity(intent.destination);
    return sourceOk && destinationOk;
  });
}
