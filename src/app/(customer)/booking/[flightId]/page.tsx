"use client";

import { useState, useEffect, use } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Plane, MapPin, Clock, ArrowLeft, User, CreditCard,
  CheckCircle2, Loader2, ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SeatSelector from "@/components/SeatSelector";
import MockPaymentModal from "@/components/MockPaymentModal";
import { useBookingStore } from "@/store/bookingStore";
import { getFlightById, getOccupiedSeats } from "@/lib/services/flightService";
import { createBooking } from "@/lib/services/bookingService";
import type { Flight } from "@/lib/types";
import { formatCurrency, formatDate, formatDateLong } from "@/lib/utils";

// =====================================================
// Multi-Step Booking Page
// =====================================================

type Step = "seat" | "details" | "checkout" | "confirmation";

const STEPS: { key: Step; label: string; icon: React.ElementType }[] = [
  { key: "seat", label: "Select Seat", icon: Plane },
  { key: "details", label: "Passenger Info", icon: User },
  { key: "checkout", label: "Payment", icon: CreditCard },
  { key: "confirmation", label: "Confirmed", icon: CheckCircle2 },
];

export default function BookingPage({ params }: { params: Promise<{ flightId: string }> }) {
  const { flightId } = use(params);
  const router = useRouter();
  const {
    selectedFlight, selectedSeat, selectFlight, selectSeat,
    passengerName, setPassengerName,
    completedBooking, setCompletedBooking,
  } = useBookingStore();

  const [flight, setFlight] = useState<Flight | null>(selectedFlight);
  const [occupiedSeats, setOccupiedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(!selectedFlight);
  const [step, setStep] = useState<Step>("seat");
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [localPassengerName, setLocalPassengerName] = useState(passengerName || "John Doe");

  // Load flight data
  useEffect(() => {
    (async () => {
      if (!flight) {
        const fetched = await getFlightById(flightId);
        if (fetched) {
          setFlight(fetched);
          selectFlight(fetched);
        }
      }
      const occupied = await getOccupiedSeats(flightId);
      setOccupiedSeats(occupied);
      setLoading(false);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flightId]);

  if (loading || !flight) {
    return (
      <div className="flex items-center justify-center min-h-screen gap-3">
        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
        <span className="text-slate-500">Loading flight details...</span>
      </div>
    );
  }

  const seatPrice = selectedSeat?.price ?? flight.base_price;

  const handleContinueToDetails = () => {
    if (!selectedSeat) return;
    setStep("details");
  };

  const handleContinueToCheckout = () => {
    setPassengerName(localPassengerName);
    setStep("checkout");
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = async (sessionId: string) => {
    setShowPaymentModal(false);
    try {
      const booking = await createBooking(
        "mock-user-001",
        flight.id,
        selectedSeat!,
        localPassengerName,
        seatPrice
      );
      setCompletedBooking({ ...booking, flight });
      setStep("confirmation");
    } catch {
      // Handle error
    }
    void sessionId;
  };

  const currentStepIdx = STEPS.findIndex((s) => s.key === step);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to search
          </button>

          {/* Flight Summary */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                  <Plane className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-black text-slate-900">
                    {flight.origin_code} → {flight.destination_code}
                  </h1>
                  <p className="text-sm text-slate-500">{flight.flight_number} • {flight.aircraft_type}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-3 text-sm text-slate-500">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {flight.origin} → {flight.destination}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDate(flight.departure_time)}
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">From</p>
              <p className="text-2xl font-black bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                {formatCurrency(flight.base_price)}
              </p>
            </div>
          </div>

          {/* Step Indicator */}
          <div className="mt-6 flex items-center gap-2">
            {STEPS.map((s, i) => (
              <div key={s.key} className="flex items-center gap-2">
                <motion.div
                  animate={{
                    backgroundColor: i <= currentStepIdx ? "#3b82f6" : "#e2e8f0",
                    color: i <= currentStepIdx ? "#ffffff" : "#94a3b8",
                  }}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                >
                  {i < currentStepIdx ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    i + 1
                  )}
                </motion.div>
                <span className={`text-xs font-medium hidden sm:block ${
                  i <= currentStepIdx ? "text-blue-600" : "text-slate-400"
                }`}>
                  {s.label}
                </span>
                {i < STEPS.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-slate-300 mx-1" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {/* Step 1: Seat Selection */}
          {step === "seat" && (
            <motion.div
              key="seat"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-8">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 mb-2">Choose Your Seat</h2>
                  <p className="text-slate-500 mb-8">Click on an available seat to select it</p>
                  <SeatSelector
                    occupiedSeats={occupiedSeats}
                    basePrice={flight.base_price}
                  />
                </div>

                {/* Sidebar Summary */}
                <div className="lg:sticky lg:top-24 h-fit">
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 mb-4">Booking Summary</h3>

                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Flight</span>
                        <span className="font-semibold text-slate-900">{flight.flight_number}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Route</span>
                        <span className="font-semibold text-slate-900">{flight.origin_code} → {flight.destination_code}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Date</span>
                        <span className="font-semibold text-slate-900">{formatDateLong(flight.departure_time)}</span>
                      </div>

                      <div className="h-px bg-slate-100 my-2" />

                      {selectedSeat ? (
                        <>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Seat</span>
                            <span className="font-bold text-blue-600">{selectedSeat.label}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-500">Class</span>
                            <span className="font-semibold text-slate-900 capitalize">{selectedSeat.type}</span>
                          </div>
                          <div className="h-px bg-slate-100 my-2" />
                          <div className="flex justify-between">
                            <span className="font-bold text-slate-900">Total</span>
                            <span className="text-xl font-black text-emerald-600">
                              {formatCurrency(selectedSeat.price)}
                            </span>
                          </div>
                        </>
                      ) : (
                        <p className="text-slate-400 text-center py-4">Select a seat to continue</p>
                      )}
                    </div>

                    <Button
                      variant="primary"
                      className="w-full mt-6"
                      disabled={!selectedSeat}
                      onClick={handleContinueToDetails}
                    >
                      Continue
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2: Passenger Details */}
          {step === "details" && (
            <motion.div
              key="details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-xl mx-auto"
            >
              <h2 className="text-2xl font-black text-slate-900 mb-2">Passenger Details</h2>
              <p className="text-slate-500 mb-8">Enter the passenger information for this booking</p>

              <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
                  <Input
                    value={localPassengerName}
                    onChange={(e) => setLocalPassengerName(e.target.value)}
                    placeholder="Enter passenger full name"
                  />
                </div>

                {/* Summary */}
                <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Flight</span>
                    <span className="font-semibold text-slate-900">{flight.flight_number}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Seat</span>
                    <span className="font-bold text-blue-600">{selectedSeat?.label}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Class</span>
                    <span className="font-semibold capitalize text-slate-900">{selectedSeat?.type}</span>
                  </div>
                  <div className="h-px bg-slate-200" />
                  <div className="flex justify-between">
                    <span className="font-bold text-slate-900">Total</span>
                    <span className="text-lg font-black text-emerald-600">
                      {formatCurrency(seatPrice)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep("seat")} className="flex-1">
                    <ArrowLeft className="w-4 h-4" />
                    Back
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleContinueToCheckout}
                    disabled={!localPassengerName.trim()}
                    className="flex-1"
                  >
                    Proceed to Payment
                    <CreditCard className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: Checkout (Modal handles this) */}
          {step === "checkout" && (
            <motion.div
              key="checkout"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center py-24 gap-3"
            >
              <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
              <span className="text-slate-500">Processing payment...</span>
            </motion.div>
          )}

          {/* Step 4: Confirmation */}
          {step === "confirmation" && completedBooking && (
            <motion.div
              key="confirmation"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-lg mx-auto text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", damping: 12, stiffness: 200 }}
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center shadow-xl shadow-emerald-500/30"
              >
                <CheckCircle2 className="w-10 h-10 text-white" />
              </motion.div>

              <h2 className="text-3xl font-black text-slate-900 mb-2">Booking Confirmed!</h2>
              <p className="text-slate-500 mb-8">Your boarding pass has been generated</p>

              {/* Ticket Card */}
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-lg"
              >
                <div className="h-2 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />
                <div className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                        <Plane className="w-5 h-5 text-white" />
                      </div>
                      <div className="text-left">
                        <p className="font-bold text-slate-900">SkyWay Airlines</p>
                        <p className="text-xs text-slate-500">{flight.flight_number}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-400">Booking Ref</p>
                      <p className="text-lg font-mono font-black text-blue-600">
                        {completedBooking.booking_reference}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-6">
                    <div className="text-left">
                      <p className="text-3xl font-black text-slate-900">{flight.origin_code}</p>
                      <p className="text-xs text-slate-500 mt-1">{flight.origin}</p>
                    </div>
                    <div className="flex-1 mx-6">
                      <div className="relative h-px bg-slate-200">
                        <Plane className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-blue-500" />
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-black text-slate-900">{flight.destination_code}</p>
                      <p className="text-xs text-slate-500 mt-1">{flight.destination}</p>
                    </div>
                  </div>

                  {/* Dashed separator */}
                  <div className="border-t-2 border-dashed border-slate-200 my-6 relative">
                    <div className="absolute -left-12 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-50" />
                    <div className="absolute -right-12 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-50" />
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-left text-sm">
                    <div>
                      <p className="text-slate-400 text-xs mb-1">Passenger</p>
                      <p className="font-bold text-slate-900">{completedBooking.passenger_name}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs mb-1">Seat</p>
                      <p className="font-bold text-blue-600">{completedBooking.seat_number}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs mb-1">Gate</p>
                      <p className="font-bold text-slate-900">{flight.gate || "TBA"}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs mb-1">Date</p>
                      <p className="font-bold text-slate-900">{formatDateLong(flight.departure_time)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs mb-1">Amount</p>
                      <p className="font-bold text-emerald-600">{formatCurrency(completedBooking.total_amount)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-xs mb-1">Status</p>
                      <p className="font-bold text-emerald-600">Confirmed</p>
                    </div>
                  </div>
                </div>
              </motion.div>

              <div className="flex gap-3 mt-8 justify-center">
                <Button variant="outline" onClick={() => router.push("/tickets")}>
                  View My Tickets
                </Button>
                <Button variant="primary" onClick={() => {
                  selectSeat(null);
                  setCompletedBooking(null);
                  router.push("/search");
                }}>
                  Book Another Flight
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Payment Modal */}
      <MockPaymentModal
        isOpen={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false);
          setStep("details");
        }}
        onSuccess={handlePaymentSuccess}
        amount={seatPrice}
        flightNumber={flight.flight_number}
        seatNumber={selectedSeat?.label ?? ""}
        passengerName={localPassengerName}
      />
    </div>
  );
}
