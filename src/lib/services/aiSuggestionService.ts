import type { AISuggestion, Flight } from "@/lib/types";
import { isMockMode } from "@/lib/utils";
import { MOCK_FLIGHTS } from "./flightService";

// =====================================================
// AI Suggestion Service
// =====================================================

function delay(ms: number = 600): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const SUGGESTION_REASONS = [
  "Based on your frequent trips to {destination}",
  "Popular route — 23% price drop this week",
  "Matches your preferred departure window",
  "Trending destination among travelers like you",
  "Your loyalty points can save you {savings} on this flight",
  "New direct route — saves 3 hours vs connecting flights",
  "Last-minute deal: {savings} off regular price",
  "Recommended based on your recent search history",
];

function pickReason(flight: Flight, index: number): { reason: string; savings: number } {
  const savings = Math.round(flight.base_price * (0.1 + Math.random() * 0.25));
  const template = SUGGESTION_REASONS[index % SUGGESTION_REASONS.length];
  const reason = template
    .replace("{destination}", flight.destination)
    .replace("{savings}", `$${savings}`);
  return { reason, savings };
}

/**
 * Fetch AI-powered flight suggestions for a user.
 * In mock mode, returns curated suggestions from the flight pool.
 * In production, this would call a LangChain RAG pipeline or similar.
 */
export async function getAISuggestions(userId?: string): Promise<AISuggestion[]> {
  if (isMockMode()) {
    await delay(1200); // Simulate AI processing time

    // Pick 3-4 recommended flights
    const shuffled = [...MOCK_FLIGHTS].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 4);

    return selected.map((flight, i) => {
      const { reason, savings } = pickReason(flight, i);
      return {
        id: `ai-${flight.id}`,
        flight,
        reason,
        confidence: 0.75 + Math.random() * 0.2,
        savings: i % 2 === 0 ? savings : undefined,
      };
    });
  }

  // Production: Call AI endpoint
  void userId;
  try {
    const response = await fetch("/api/ai-suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
    const data = await response.json();
    return data.suggestions as AISuggestion[];
  } catch {
    // Fallback: return empty
    return [];
  }
}

/**
 * Get personalized search suggestions (autocomplete)
 */
export async function getSearchSuggestions(
  query: string
): Promise<{ cities: string[]; airports: string[] }> {
  if (isMockMode()) {
    await delay(200);
    const allCities = [
      "New York", "Los Angeles", "San Francisco", "Chicago", "Miami",
      "London", "Paris", "Tokyo", "Dubai", "São Paulo", "Singapore",
      "Sydney", "Berlin", "Toronto", "Hong Kong",
    ];
    const allAirports = [
      "JFK", "LAX", "SFO", "ORD", "MIA",
      "LHR", "CDG", "NRT", "DXB", "GRU", "SIN",
      "SYD", "BER", "YYZ", "HKG",
    ];

    const q = query.toLowerCase();
    return {
      cities: allCities.filter((c) => c.toLowerCase().includes(q)),
      airports: allAirports.filter((a) => a.toLowerCase().includes(q)),
    };
  }

  return { cities: [], airports: [] };
}
