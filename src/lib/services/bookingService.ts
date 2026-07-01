import type { Booking, SeatInfo } from "@/lib/types";
import { isMockMode, generateBookingRef } from "@/lib/utils";

// =====================================================
// Mock Bookings State (In-Memory)
// =====================================================
const MOCK_BOOKINGS: Booking[] = [
  {
    id: "bk-001",
    user_id: "mock-user-001",
    flight_id: "fl-001",
    seat_number: "6A",
    passenger_name: "John Doe",
    payment_status: "completed",
    total_amount: 549.99,
    booking_reference: "ABX92K",
    created_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    id: "bk-002",
    user_id: "mock-user-001",
    flight_id: "fl-003",
    seat_number: "12C",
    passenger_name: "John Doe",
    payment_status: "completed",
    total_amount: 649.99,
    booking_reference: "QWE34R",
    created_at: new Date(Date.now() - 5 * 86400000).toISOString(),
    updated_at: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
];

function delay(ms: number = 600): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// =====================================================
// Booking Service
// =====================================================

export async function createBooking(
  userId: string,
  flightId: string,
  seat: SeatInfo,
  passengerName: string,
  totalAmount: number
): Promise<Booking> {
  if (isMockMode()) {
    await delay(500);
    const booking: Booking = {
      id: `bk-${Date.now()}`,
      user_id: userId,
      flight_id: flightId,
      seat_number: seat.label,
      passenger_name: passengerName,
      payment_status: "completed",
      total_amount: totalAmount,
      booking_reference: generateBookingRef(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    MOCK_BOOKINGS.push(booking);
    return booking;
  }

  const { createClient } = await import("@/lib/supabase");
  const supabase = createClient();
  const { data, error } = await supabase
    .from("bookings")
    .insert({
      user_id: userId,
      flight_id: flightId,
      seat_number: seat.label,
      passenger_name: passengerName,
      total_amount: totalAmount,
      payment_status: "completed",
    })
    .select()
    .single();

  if (error) throw error;
  return data as Booking;
}

export async function getUserBookings(userId: string): Promise<Booking[]> {
  if (isMockMode()) {
    await delay(500);
    // Import flights for joining
    const { MOCK_FLIGHTS } = await import("./flightService");
    return MOCK_BOOKINGS
      .filter((b) => b.user_id === userId)
      .map((b) => ({
        ...b,
        flight: MOCK_FLIGHTS.find((f) => f.id === b.flight_id),
      }));
  }

  const { createClient } = await import("@/lib/supabase");
  const supabase = createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("*, flight:flights(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Booking[];
}

export async function getAllBookings(): Promise<Booking[]> {
  if (isMockMode()) {
    await delay(400);
    const { MOCK_FLIGHTS } = await import("./flightService");
    return MOCK_BOOKINGS.map((b) => ({
      ...b,
      flight: MOCK_FLIGHTS.find((f) => f.id === b.flight_id),
    }));
  }

  const { createClient } = await import("@/lib/supabase");
  const supabase = createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("*, flight:flights(*)")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Booking[];
}

export async function getBookingByReference(ref: string): Promise<Booking | null> {
  if (isMockMode()) {
    await delay(300);
    const { MOCK_FLIGHTS } = await import("./flightService");
    const booking = MOCK_BOOKINGS.find(
      (b) => b.booking_reference.toLowerCase() === ref.toLowerCase()
    );
    if (!booking) return null;
    return {
      ...booking,
      flight: MOCK_FLIGHTS.find((f) => f.id === booking.flight_id),
    };
  }

  const { createClient } = await import("@/lib/supabase");
  const supabase = createClient();
  const { data, error } = await supabase
    .from("bookings")
    .select("*, flight:flights(*)")
    .eq("booking_reference", ref.toUpperCase())
    .single();

  if (error) return null;
  return data as Booking;
}

export { MOCK_BOOKINGS };
