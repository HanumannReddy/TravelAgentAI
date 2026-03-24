"use client";

import {
  Bot,
  BusFront,
  CheckCheck,
  Plane,
  SendHorizonal,
  ShieldCheck,
  Sparkles,
  Train,
  Zap,
} from "lucide-react";
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";

import { IntentSummary } from "@/components/intent-summary";
import { RecommendationCard } from "@/components/recommendation-card";
import { Input } from "@/components/ui/input";
import type { ChatMessage, RecommendationResponse } from "@/lib/types";
import { useTravelStore } from "@/store/travel-store";

const starterPrompts = [
  { icon: BusFront, label: "Cheapest sleeper bus HYD → VJA tomorrow night" },
  { icon: Train,    label: "Reliable train HYD → VJA tomorrow morning" },
  { icon: Plane,    label: "Fastest option BLR → HYD tomorrow" },
];

function formatBubbleTime() {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());
}

function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="bubble-in flex max-w-[70%] items-end gap-2">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#00a884]/15">
          <Bot className="size-4 text-[#00a884]" />
        </div>
        <div className="rounded-2xl rounded-bl-sm bg-[#202c33] px-4 py-3">
          <div className="flex items-center gap-1.5">
            <span className="typing-dot size-2 rounded-full bg-[#8696a0]" />
            <span className="typing-dot size-2 rounded-full bg-[#8696a0]" />
            <span className="typing-dot size-2 rounded-full bg-[#8696a0]" />
          </div>
        </div>
      </div>
    </div>
  );
}

function RecommendationSections({
  recommendation,
  compact = false,
}: {
  recommendation: RecommendationResponse;
  compact?: boolean;
}) {
  const bestMatches = recommendation.bestMatches.length > 0
    ? recommendation.bestMatches.slice(0, 5)
    : [recommendation.bestOption];
  const alternatives = recommendation.alternatives.slice(0, 5);
  const gridClass = compact ? "grid gap-2" : "grid gap-2 md:grid-cols-2 xl:grid-cols-2";

  return (
    <div className="mt-4 space-y-3">
      <IntentSummary intent={recommendation.intent} />

      <div className="rounded-2xl border border-[#00a884]/25 bg-gradient-to-br from-[#00a884]/10 via-[#152229] to-[#152229] p-2.5 sm:p-3">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#00a884]">
            <Zap className="size-3" /> Best matches
          </div>
          <span className="rounded-full bg-[#00a884]/18 px-2 py-0.5 text-[10px] font-semibold text-[#6de6cc]">
            {bestMatches.length} options
          </span>
        </div>
        <div className={gridClass}>
          {bestMatches.map((option, index) => (
            <RecommendationCard
              key={`best-${option.id}-${index}`}
              emphasis={index === 0 ? "best" : "alternative"}
              option={option}
            />
          ))}
        </div>
      </div>

      {alternatives.length > 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#1a262d] p-2.5 sm:p-3">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#b5c0c7]">
              <ShieldCheck className="size-3" /> Alternatives
            </div>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-[#c5d0d6]">
              {alternatives.length} options
            </span>
          </div>
          <div className={gridClass}>
            {alternatives.map((option, index) => (
              <RecommendationCard key={`alt-${option.id}-${index}`} option={option} />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const recommendation = message.recommendations;

  return (
    <div className={`bubble-in flex ${isUser ? "justify-end" : "items-end gap-2"}`}>
      {!isUser ? (
        <div className="mb-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#00a884]/15">
          <Bot className="size-4 text-[#00a884]" />
        </div>
      ) : null}

      <div className={isUser ? "max-w-[88%] sm:max-w-[74%] xl:max-w-[62%]" : "flex-1 max-w-[98%] xl:max-w-[96%]"}>
        <div
          className={isUser
            ? "rounded-2xl rounded-br-sm bg-[#005c4b] px-4 py-2.5 text-[#e9edef] shadow-lg"
            : "rounded-2xl rounded-bl-sm bg-[#202c33] px-4 py-2.5 text-[#e9edef] shadow-lg"}
        >
          <p className="text-sm leading-6">{message.content}</p>

          {recommendation ? <RecommendationSections recommendation={recommendation} /> : null}

          <div className="mt-1.5 flex items-center justify-end gap-1 text-[11px] text-[#8696a0]">
            {formatBubbleTime()}
            {isUser ? <CheckCheck className="size-3.5 text-[#53bdeb]" /> : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TravelAssistant() {
  const [query, setQuery] = useState("");
  const { messages, loading, submitQuery } = useTravelStore();
  const endRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || loading) return;
    setQuery("");
    await submitQuery(trimmed);
  };

  const handleChip = (label: string) => {
    setQuery(label);
    inputRef.current?.focus();
  };

  const hasMessages = messages.length > 1;
  const latestRecommendation = [...messages].reverse().find((message) => message.recommendations)?.recommendations;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#0b141a] text-[#e9edef]">

      {/* ── Header ── */}
      <header className="z-20 shrink-0 border-b border-white/8 bg-[#202c33] px-4 py-2.5 shadow-md sm:px-6">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-[#00a884] to-[#008069] text-white shadow-lg">
              <Sparkles className="size-5" />
            </div>
            <span className="absolute bottom-0 right-0 size-2.5 rounded-full bg-[#00a884] ring-2 ring-[#202c33]" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-[#e9edef]">TravelIQ AI</h1>
            <p className="text-xs text-[#00a884]">Online · Bus · Train · Flight</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden rounded-full bg-[#00a884]/12 px-3 py-1 text-xs font-medium text-[#00a884] sm:inline">
            AI-powered · No booking, just decisions
          </span>
        </div>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col 2xl:mx-auto 2xl:grid 2xl:w-full 2xl:max-w-[1700px] 2xl:grid-cols-[minmax(0,1fr)_430px] 2xl:gap-5 2xl:px-5 2xl:py-4">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden 2xl:rounded-2xl 2xl:border 2xl:border-white/8 2xl:bg-[#111b21]/70">
          {/* ── Chat area (scrollable) ── */}
          <div
            className="chat-scroll flex-1 overflow-y-auto"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg width='52' height='52' viewBox='0 0 52 52' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.022' fill-rule='evenodd'%3E%3Cpath d='M26 0l26 26-26 26L0 26z'/%3E%3C/g%3E%3C/svg%3E\")",
            }}
          >
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-3 py-4 sm:px-5 xl:px-6">

              {/* Date chip */}
              <div className="flex justify-center">
                <span className="rounded-lg bg-[#182229]/90 px-4 py-1.5 text-xs text-[#8696a0] shadow">
                  Today · {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                </span>
              </div>

              {/* Welcome card shown before any user message */}
              {!hasMessages ? (
                <div className="bubble-in mx-auto mt-4 w-full max-w-2xl rounded-3xl border border-white/8 bg-[#182229] p-5 text-center shadow-xl sm:p-6">
                  <div className="mx-auto mb-3 flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-[#00a884] to-[#008069] shadow-lg">
                    <Sparkles className="size-7 text-white" />
                  </div>
                  <h2 className="mb-1 text-base font-semibold text-[#e9edef]">Your AI Travel Advisor</h2>
                  <p className="mb-4 text-xs leading-5 text-[#8696a0]">
                    Describe your trip in plain language. I will rank the best bus, train, or flight options and explain why.
                  </p>
                  <div className="flex flex-col gap-2">
                    {starterPrompts.map(({ icon: Icon, label }) => (
                      <button
                        key={label}
                        className="flex items-center gap-2.5 rounded-2xl border border-white/8 bg-[#202c33] px-4 py-2.5 text-left text-sm text-[#d1d7db] transition hover:bg-[#2a3942]"
                        onClick={() => handleChip(label)}
                        type="button"
                      >
                        <Icon className="size-4 shrink-0 text-[#00a884]" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}

              {loading ? <TypingIndicator /> : null}

              <div ref={endRef} />
            </div>
          </div>

          {/* ── Always-visible bottom bar ── */}
          <div className="z-20 shrink-0 border-t border-white/8 bg-[#202c33] px-3 py-2 sm:px-5 2xl:border-t-white/10">
            <div className="mx-auto w-full max-w-6xl">

              {/* Chip suggestions row – only shown when no messages yet */}
              {!hasMessages ? (
                <div className="mb-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {starterPrompts.map(({ icon: Icon, label }) => (
                    <button
                      key={label}
                      className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-[#2a3942] px-3 py-1.5 text-xs text-[#d1d7db] transition hover:bg-[#3a4a54]"
                      onClick={() => handleChip(label)}
                      type="button"
                    >
                      <Icon className="size-3.5 text-[#00a884]" />
                      {label}
                    </button>
                  ))}
                </div>
              ) : null}

              <form className="flex items-center gap-2 sm:gap-3" onSubmit={handleSubmit}>
                {/* Input wrapper */}
                <div className="flex flex-1 items-center gap-2 rounded-full bg-[#2a3942] px-4 py-1 ring-1 ring-transparent transition-all focus-within:ring-[#00a884]/40">
                  <Input
                    ref={inputRef}
                    value={query}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
                    placeholder="Ask about bus, train or flight…"
                    disabled={loading}
                    className="h-10 flex-1 border-0 bg-transparent px-0 text-sm text-[#e9edef] placeholder:text-[#8696a0] focus-visible:ring-0 disabled:opacity-60"
                  />
                </div>

                {/* Send */}
                <button
                  type="submit"
                  disabled={loading || !query.trim()}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#00a884] text-white shadow-md transition hover:bg-[#008069] disabled:opacity-50"
                >
                  <SendHorizonal className="size-5" />
                </button>
              </form>
            </div>
          </div>
        </div>

        <aside className="hidden min-h-0 flex-col overflow-hidden rounded-2xl border border-white/8 bg-[#111b21]/80 2xl:flex">
          <div className="border-b border-white/8 bg-[#202c33]/70 px-4 py-3">
            <h3 className="text-sm font-semibold text-[#e9edef]">Live Recommendations</h3>
            <p className="text-xs text-[#8696a0]">Top 5 best matches + top 5 alternatives</p>
          </div>

          <div className="chat-scroll flex-1 overflow-y-auto px-3 py-3">
            {latestRecommendation ? (
              <RecommendationSections compact recommendation={latestRecommendation} />
            ) : (
              <div className="rounded-2xl border border-white/8 bg-[#182229] p-4 text-sm text-[#8696a0]">
                Ask a travel query to populate this live side panel.
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
