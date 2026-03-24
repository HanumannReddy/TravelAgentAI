import { create } from "zustand";

import type { ChatMessage, RecommendationResponse } from "@/lib/types";

interface TravelStore {
  messages: ChatMessage[];
  loading: boolean;
  error?: string;
  submitQuery: (query: string) => Promise<void>;
}

const initialMessages: ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Describe your trip in natural language. I will extract your travel intent, rank options, and explain the best route with two strong alternatives.",
  },
];

export const useTravelStore = create<TravelStore>((set) => ({
  messages: initialMessages,
  loading: false,
  error: undefined,
  submitQuery: async (query: string) => {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: query,
    };

    set((state: TravelStore) => ({
      loading: true,
      error: undefined,
      messages: [...state.messages, userMessage],
    }));

    try {
      const response = await fetch("/api/recommendations", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query }),
      });

      const data = (await response.json()) as RecommendationResponse | { error: string };

      if (!response.ok || "error" in data) {
        throw new Error("error" in data ? data.error : "Unable to fetch recommendations.");
      }

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: `I found the strongest option for ${data.intent.source} to ${data.intent.destination} and included two alternatives for comparison.`,
        recommendations: data,
      };

      set((state: TravelStore) => ({
        loading: false,
        messages: [...state.messages, assistantMessage],
      }));
    } catch (error) {
      set((state: TravelStore) => ({
        loading: false,
        error: error instanceof Error ? error.message : "Unexpected error",
        messages: [
          ...state.messages,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content: error instanceof Error ? error.message : "Unable to process this request.",
          },
        ],
      }));
    }
  },
}));
