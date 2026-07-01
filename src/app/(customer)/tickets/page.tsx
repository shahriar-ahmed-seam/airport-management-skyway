"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plane, Ticket, MapPin, Clock, Loader2, Calendar } from "lucide-react";
import { getUserBookings } from "@/lib/services/bookingService";
import type { Booking } from "@/lib/types";
import { formatCurrency, formatDate, formatDateLong } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

// =====================================================
// My Tickets Page
// =====================================================

export default function TicketsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getUserBookings("mock-user-001");
        setBookings(data);
      } catch {
        // Handle error
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
        <span className="text-slate-500">Loading your tickets...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-8"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <Ticket className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900">My Tickets</h1>
            <p className="text-sm text-slate-500">{bookings.length} booking(s)</p>
          </div>
        </motion.div>

        {bookings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-24 gap-4"
          >
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Plane className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No tickets yet</h3>
            <p className="text-sm text-slate-500">Book a flight to see your tickets here</p>
          </motion.div>
        ) : (
          <div className="space-y-6">
            <AnimatePresence>
              {bookings.map((booking, i) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  {/* Top Color Bar */}
                  <div className="h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500" />

                  <div className="p-6 sm:p-8">
                    {/* Header Row */}
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                          <Plane className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">SkyWay Airlines</p>
                          <p className="text-xs text-slate-500">
                            {booking.flight?.flight_number ?? "—"}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-slate-400">Booking Ref</p>
                        <p className="text-lg font-mono font-black text-blue-600">
                          {booking.booking_reference}
                        </p>
                      </div>
                    </div>

                    {/* Route */}
                    {booking.flight && (
                      <div className="flex items-center justify-between mb-6">
                        <div>
                          <p className="text-3xl font-black text-slate-900">
                            {booking.flight.origin_code}
                          </p>
                          <div className="flex items-center gap-1 mt-1">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            <p className="text-xs text-slate-500">{booking.flight.origin}</p>
                          </div>
                        </div>
                        <div className="flex-1 mx-6">
                          <div className="relative h-px bg-slate-200">
                            <Plane className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-blue-500" />
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-3xl font-black text-slate-900">
                            {booking.flight.destination_code}
                          </p>
                          <div className="flex items-center gap-1 mt-1 justify-end">
                            <p className="text-xs text-slate-500">{booking.flight.destination}</p>
                            <MapPin className="w-3 h-3 text-slate-400" />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Dashed separator */}
                    <div className="border-t-2 border-dashed border-slate-100 my-5 relative">
                      <div className="absolute -left-11 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-50" />
                      <div className="absolute -right-11 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-50" />
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-slate-400 text-xs mb-1 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> Date
                        </p>
                        <p className="font-semibold text-slate-900">
                          {booking.flight
                            ? formatDateLong(booking.flight.departure_time)
                            : "—"
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-xs mb-1 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> Time
                        </p>
                        <p className="font-semibold text-slate-900">
                          {booking.flight
                            ? formatDate(booking.flight.departure_time)
                            : "—"
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-xs mb-1">Seat</p>
                        <p className="font-bold text-blue-600">{booking.seat_number}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-xs mb-1">Gate</p>
                        <p className="font-semibold text-slate-900">{booking.flight?.gate ?? "TBA"}</p>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            booking.payment_status === "completed"
                              ? "success"
                              : booking.payment_status === "refunded"
                                ? "danger"
                                : "warning"
                          }
                        >
                          {booking.payment_status}
                        </Badge>
                        <span className="text-xs text-slate-400">
                          Booked {formatDate(booking.created_at)}
                        </span>
                      </div>
                      <p className="text-lg font-black text-emerald-600">
                        {formatCurrency(booking.total_amount)}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
