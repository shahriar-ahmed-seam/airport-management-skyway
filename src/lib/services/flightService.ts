import type { Flight, FlightStatus, SearchParams } from "@/lib/types";
import { isMockMode } from "@/lib/utils";

// =====================================================
// Mock Flight Data
// =====================================================
const MOCK_FLIGHTS: Flight[] = [
  {
    id: "fl-001",
    flight_number: "SW-1001",
    airline: "SkyWay Airlines",
    origin: "New York",
    destination: "London",
    origin_code: "JFK",
    destination_code: "LHR",
    departure_time: new Date(Date.now() + 2 * 86400000).toISOString(),
    arrival_time: new Date(Date.now() + 2 * 86400000 + 7 * 3600000).toISOString(),
    base_price: 549.99,
    total_seats: 180,
    status: "scheduled",
    gate: "A12",
    aircraft_type: "Boeing 777",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "fl-002",
    flight_number: "SW-1002",
    airline: "SkyWay Airlines",
    origin: "Los Angeles",
    destination: "Tokyo",
    origin_code: "LAX",
    destination_code: "NRT",
    departure_time: new Date(Date.now() + 3 * 86400000).toISOString(),
    arrival_time: new Date(Date.now() + 3 * 86400000 + 11 * 3600000).toISOString(),
    base_price: 879.99,
    total_seats: 200,
    status: "scheduled",
    gate: "B7",
    aircraft_type: "Airbus A380",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "fl-003",
    flight_number: "SW-1003",
    airline: "SkyWay Airlines",
    origin: "San Francisco",
    destination: "Paris",
    origin_code: "SFO",
    destination_code: "CDG",
    departure_time: new Date(Date.now() + 1 * 86400000).toISOString(),
    arrival_time: new Date(Date.now() + 1 * 86400000 + 10 * 3600000).toISOString(),
    base_price: 649.99,
    total_seats: 160,
    status: "boarding",
    gate: "C3",
    aircraft_type: "Boeing 787",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "fl-004",
    flight_number: "SW-1004",
    airline: "SkyWay Airlines",
    origin: "Chicago",
    destination: "Dubai",
    origin_code: "ORD",
    destination_code: "DXB",
    departure_time: new Date(Date.now() + 4 * 86400000).toISOString(),
    arrival_time: new Date(Date.now() + 4 * 86400000 + 13 * 3600000).toISOString(),
    base_price: 999.99,
    total_seats: 220,
    status: "scheduled",
    gate: "D5",
    aircraft_type: "Airbus A350",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "fl-005",
    flight_number: "SW-1005",
    airline: "SkyWay Airlines",
    origin: "Miami",
    destination: "São Paulo",
    origin_code: "MIA",
    destination_code: "GRU",
    departure_time: new Date(Date.now() + 1 * 86400000).toISOString(),
    arrival_time: new Date(Date.now() + 1 * 86400000 + 8 * 3600000).toISOString(),
    base_price: 429.99,
    total_seats: 150,
    status: "delayed",
    gate: "E9",
    aircraft_type: "Boeing 737",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "fl-006",
    flight_number: "SW-1006",
    airline: "SkyWay Airlines",
    origin: "New York",
    destination: "Tokyo",
    origin_code: "JFK",
    destination_code: "NRT",
    departure_time: new Date(Date.now() + 5 * 86400000).toISOString(),
    arrival_time: new Date(Date.now() + 5 * 86400000 + 14 * 3600000).toISOString(),
    base_price: 1149.99,
    total_seats: 200,
    status: "scheduled",
    gate: "F2",
    aircraft_type: "Boeing 777",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "fl-007",
    flight_number: "SW-1007",
    airline: "SkyWay Airlines",
    origin: "London",
    destination: "Dubai",
    origin_code: "LHR",
    destination_code: "DXB",
    departure_time: new Date(Date.now() + 2 * 86400000).toISOString(),
    arrival_time: new Date(Date.now() + 2 * 86400000 + 7 * 3600000).toISOString(),
    base_price: 699.99,
    total_seats: 180,
    status: "scheduled",
    gate: "G8",
    aircraft_type: "Airbus A350",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "fl-008",
    flight_number: "SW-1008",
    airline: "SkyWay Airlines",
    origin: "Paris",
    destination: "New York",
    origin_code: "CDG",
    destination_code: "JFK",
    departure_time: new Date(Date.now() + 6 * 86400000).toISOString(),
    arrival_time: new Date(Date.now() + 6 * 86400000 + 8 * 3600000).toISOString(),
    base_price: 599.99,
    total_seats: 160,
    status: "scheduled",
    gate: "H1",
    aircraft_type: "Boeing 787",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

// Simulated network latency
function delay(ms: number = 600): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// =====================================================
// Flight Service
// =====================================================

export async function getAllFlights(): Promise<Flight[]> {
  if (isMockMode()) {
    await delay();
    return [...MOCK_FLIGHTS];
  }

  const { createClient } = await import("@/lib/supabase");
  const supabase = createClient();
  const { data, error } = await supabase
    .from("flights")
    .select("*")
    .order("departure_time", { ascending: true });

  if (error) throw error;
  return data as Flight[];
}

export async function getFlightById(id: string): Promise<Flight | null> {
  if (isMockMode()) {
    await delay(300);
    return MOCK_FLIGHTS.find((f) => f.id === id) ?? null;
  }

  const { createClient } = await import("@/lib/supabase");
  const supabase = createClient();
  const { data, error } = await supabase
    .from("flights")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data as Flight;
}

export async function searchFlights(params: SearchParams): Promise<Flight[]> {
  if (isMockMode()) {
    await delay(800);
    return MOCK_FLIGHTS.filter((f) => {
      const matchOrigin = !params.origin ||
        f.origin.toLowerCase().includes(params.origin.toLowerCase()) ||
        f.origin_code.toLowerCase().includes(params.origin.toLowerCase());
      const matchDest = !params.destination ||
        f.destination.toLowerCase().includes(params.destination.toLowerCase()) ||
        f.destination_code.toLowerCase().includes(params.destination.toLowerCase());
      return matchOrigin && matchDest;
    });
  }

  const { createClient } = await import("@/lib/supabase");
  const supabase = createClient();
  let query = supabase.from("flights").select("*");

  if (params.origin) {
    query = query.or(
      `origin.ilike.%${params.origin}%,origin_code.ilike.%${params.origin}%`
    );
  }
  if (params.destination) {
    query = query.or(
      `destination.ilike.%${params.destination}%,destination_code.ilike.%${params.destination}%`
    );
  }

  const { data, error } = await query.order("departure_time", { ascending: true });
  if (error) throw error;
  return data as Flight[];
}

export async function updateFlightStatus(
  flightId: string,
  status: FlightStatus
): Promise<Flight> {
  if (isMockMode()) {
    await delay(400);
    const flight = MOCK_FLIGHTS.find((f) => f.id === flightId);
    if (!flight) throw new Error("Flight not found");
    flight.status = status;
    return { ...flight };
  }

  const { createClient } = await import("@/lib/supabase");
  const supabase = createClient();
  const { data, error } = await supabase
    .from("flights")
    .update({ status })
    .eq("id", flightId)
    .select()
    .single();

  if (error) throw error;
  return data as Flight;
}

export async function getOccupiedSeats(flightId: string): Promise<string[]> {
  if (isMockMode()) {
    await delay(300);
    // Return some mock occupied seats
    const occupied = [
      "1A", "1B", "1E", "1F",
      "2C", "2D",
      "3A", "3F",
      "4B", "4E",
      "5A", "5C", "5D", "5F",
      "7A", "7B", "7C",
      "8D", "8E", "8F",
      "10A", "10B",
      "12C", "12D",
      "15E", "15F",
      "18A", "18F",
      "20B", "20C", "20D", "20E",
    ];
    return occupied;
  }

  const { createClient } = await import("@/lib/supabase");
  const supabase = createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("seat_number")
    .eq("flight_id", flightId)
    .neq("payment_status", "refunded");

  if (error) throw error;
  return (data ?? []).map((b) => b.seat_number);
}

export { MOCK_FLIGHTS };
