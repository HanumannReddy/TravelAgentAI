export type TravelMode = "bus" | "train" | "flight";
export type TravelClass =
  | "seater"
  | "sleeper"
  | "semi-sleeper"
  | "ac"
  | "non-ac"
  | "economy"
  | "business"
  | "premium";
export type TimePreference = "morning" | "afternoon" | "evening" | "night" | "any";
export type SortPreference = "cheapest" | "fastest" | "best" | "reliable";

export interface TravelIntent {
  rawQuery: string;
  source: string;
  destination: string;
  dateLabel: string;
  isoDate: string;
  mode: TravelMode | "any";
  travelClass?: TravelClass;
  timePreference: TimePreference;
  sortPreference: SortPreference;
  passengerCount: number;
  maxBudget?: number;
  requiresWifi?: boolean;
  requiresCharging?: boolean;
}

export interface TravelOption {
  id: string;
  mode: TravelMode;
  operator: string;
  name: string;
  source: string;
  destination: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  price: number;
  rating: number;
  reliability: number;
  availableClasses: TravelClass[];
  amenities: string[];
  boardingPoint: string;
  droppingPoint: string;
  availableSeats: number;
  affiliateUrl: string;
}

export interface ScoredTravelOption extends TravelOption {
  score: number;
  matchReasons: string[];
  insights: {
    priceHint: string;
    reliabilityNote: string;
  };
  explanation: string;
}

export interface RecommendationResponse {
  intent: TravelIntent;
  bestOption: ScoredTravelOption;
  bestMatches: ScoredTravelOption[];
  alternatives: ScoredTravelOption[];
  searchedAt: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendations?: RecommendationResponse;
}
