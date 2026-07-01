import { create } from "zustand";
import type { Flight, SeatInfo, Booking, Profile } from "@/lib/types";

// =====================================================
// Booking Flow Steps
// =====================================================
export type BookingStep = "search" | "select-flight" | "select-seat" | "checkout" | "confirmation";

interface BookingState {
  // Current step
  currentStep: BookingStep;
  setStep: (step: BookingStep) => void;

  // Search
  searchOrigin: string;
  searchDestination: string;
  searchDate: string;
  setSearchParams: (origin: string, destination: string, date: string) => void;

  // Selected flight
  selectedFlight: Flight | null;
  selectFlight: (flight: Flight) => void;

  // Seat selection
  selectedSeat: SeatInfo | null;
  selectSeat: (seat: SeatInfo | null) => void;

  // Passenger info
  passengerName: string;
  setPassengerName: (name: string) => void;

  // Payment
  isProcessingPayment: boolean;
  setProcessingPayment: (processing: boolean) => void;

  // Completed booking
  completedBooking: Booking | null;
  setCompletedBooking: (booking: Booking | null) => void;

  // User profile (mock)
  currentUser: Profile | null;
  setCurrentUser: (user: Profile | null) => void;

  // Reset
  resetBooking: () => void;
}

const initialState = {
  currentStep: "search" as BookingStep,
  searchOrigin: "",
  searchDestination: "",
  searchDate: "",
  selectedFlight: null,
  selectedSeat: null,
  passengerName: "",
  isProcessingPayment: false,
  completedBooking: null,
};

export const useBookingStore = create<BookingState>((set) => ({
  ...initialState,
  currentUser: null,

  setStep: (step) => set({ currentStep: step }),

  setSearchParams: (origin, destination, date) =>
    set({ searchOrigin: origin, searchDestination: destination, searchDate: date }),

  selectFlight: (flight) =>
    set({ selectedFlight: flight, currentStep: "select-seat", selectedSeat: null }),

  selectSeat: (seat) => set({ selectedSeat: seat }),

  setPassengerName: (name) => set({ passengerName: name }),

  setProcessingPayment: (processing) => set({ isProcessingPayment: processing }),

  setCompletedBooking: (booking) =>
    set({ completedBooking: booking, currentStep: "confirmation" }),

  setCurrentUser: (user) => set({ currentUser: user }),

  resetBooking: () => set(initialState),
}));
