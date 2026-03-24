# TravelIQ AI

TravelIQ AI is a production-style MVP for an AI travel decision assistant that helps users choose the best bus, train, or flight option from a natural language prompt.

## What it does

- Parses natural language travel requests into structured intent
- Searches a sample multimodal inventory
- Ranks options with a weighted scoring engine
- Returns 1 best recommendation + 2 alternatives
- Explains why each recommendation was selected
- Provides mock affiliate redirect links
- Works without an AI key using a deterministic fallback parser
- Upgrades to AI-assisted parsing and explanation when `OPENAI_API_KEY` is configured

## Example prompts

- Find cheapest sleeper bus from Hyderabad to Vijayawada tomorrow night
- Need the most reliable train from Hyderabad to Vijayawada tomorrow morning
- Suggest the fastest option from Bengaluru to Hyderabad for tomorrow

## Tech stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Zustand
- shadcn-style reusable UI primitives
- Node-based API route layer
- Optional OpenAI-compatible API integration

## Folder structure

```text
.
├── .github/
│   └── copilot-instructions.md
├── src/
│   ├── app/
│   │   ├── api/recommendations/route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/
│   │   │   ├── badge.tsx
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   └── input.tsx
│   │   ├── intent-summary.tsx
│   │   ├── recommendation-card.tsx
│   │   └── travel-assistant.tsx
│   ├── data/
│   │   └── travel-options.ts
│   ├── lib/
│   │   ├── ai/
│   │   │   ├── explainer.ts
│   │   │   ├── intent-parser.ts
│   │   │   ├── openai.ts
│   │   │   └── prompts.ts
│   │   ├── services/
│   │   │   └── travel-search.ts
│   │   ├── ranking.ts
│   │   ├── types.ts
│   │   └── utils.ts
│   └── store/
│       └── travel-store.ts
├── .env.example
├── components.json
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

## Request flow

1. User enters a natural language travel prompt in chat UI
2. `POST /api/recommendations` receives the query
3. Intent parser extracts `source`, `destination`, `date`, `mode`, `class`, and preferences
4. Search layer filters sample inventory
5. Ranking engine scores candidates using price, rating, reliability, timing, and duration
6. Explanation layer returns human-readable reasoning
7. UI highlights the best option and shows two alternatives

## AI prompts used

### System prompt for intent extraction

```text
You are an AI travel intent parser for a multimodal travel decision engine.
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
If a field is missing, infer the safest reasonable value.
```

### User prompt for intent extraction

```text
Parse this travel request into JSON: <user query>
```

### System prompt for explanations

```text
You explain why a travel option was selected.
Use concise product language.
Focus on price-value, timing fit, rating, and reliability.
Return only plain text.
```

### User prompt for explanations

```text
User intent: <intent json>
Option: <scored option json>
Explain why this is a good recommendation in 2 sentences.
```

## Ranking algorithm

Ranking is implemented in `src/lib/ranking.ts`.

### Scoring dimensions

- Price score
- Rating score
- Reliability score
- Timing match score
- Duration score
- Preference bonuses for class, Wi-Fi, and charging

### Weight profiles

- `cheapest`: price-heavy weighting
- `fastest`: duration-heavy weighting
- `reliable`: reliability-heavy weighting
- `best`: balanced weighting

### Output

Each ranked option includes:

- `score`
- `matchReasons`
- `insights.priceHint`
- `insights.reliabilityNote`
- `explanation`

## Sample dataset

The sample inventory lives in `src/data/travel-options.ts` and includes:

- Bus routes
- Train routes
- Flight routes
- Ratings
- Reliability scores
- Amenities
- Seat/class availability
- Mock affiliate URLs

## Environment variables

Create a `.env.local` file if you want live AI parsing/explanations:

```bash
OPENAI_API_KEY=your_key_here
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4.1-mini
```

If no key is configured, the app still works using the built-in fallback parser and template-based explanation engine.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production checks completed

- `npm run build`
- `npm run lint`

## Future upgrades

- Real inventory provider integrations
- Affiliate link tracking
- Persistent search history
- Price prediction and demand forecasting
- User profile memory and saved preferences
