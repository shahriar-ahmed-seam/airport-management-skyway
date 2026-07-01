// =====================================================
// Shared Type Definitions
// =====================================================

export type UserRole = "user" | "admin";

export type FlightStatus =
  | "scheduled"
  | "boarding"
  | "in_air"
  | "landed"
  | "delayed"
  | "cancelled";

export type PaymentStatus = "pending" | "completed" | "refunded";

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
  avatar_url?: string;
  frequent_flyer_points: number;
  created_at: string;
  updated_at: string;
}

export interface Flight {
  id: string;
  flight_number: string;
  airline: string;
  origin: string;
  destination: string;
  origin_code: string;
  destination_code: string;
  departure_time: string;
  arrival_time: string;
  base_price: number;
  total_seats: number;
  status: FlightStatus;
  gate?: string;
  aircraft_type: string;
  created_at: string;
  updated_at: string;
}

export interface Booking {
  id: string;
  user_id: string;
  flight_id: string;
  seat_number: string;
  passenger_name: string;
  payment_status: PaymentStatus;
  total_amount: number;
  stripe_session_id?: string;
  booking_reference: string;
  created_at: string;
  updated_at: string;
  // Joined
  flight?: Flight;
}

export interface SeatInfo {
  id: string;
  label: string;
  row: number;
  column: string;
  isAvailable: boolean;
  isSelected: boolean;
  price: number;
  type: "economy" | "business" | "first";
}

export interface SearchParams {
  origin: string;
  destination: string;
  date: string;
}

export interface AISuggestion {
  id: string;
  flight: Flight;
  reason: string;
  confidence: number;
  savings?: number;
}

export interface RevenueDataPoint {
  date: string;
  revenue: number;
  bookings: number;
}

export interface DashboardKPIs {
  totalRevenue: number;
  revenueChange: number;
  activeFlights: number;
  flightsChange: number;
  bookingsToday: number;
  bookingsChange: number;
  totalPassengers: number;
  passengersChange: number;
}
