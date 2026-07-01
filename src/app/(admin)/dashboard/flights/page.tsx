"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plane, ArrowLeft, Loader2, ChevronDown,
  CheckCircle2, AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getAllFlights, updateFlightStatus } from "@/lib/services/flightService";
import type { Flight, FlightStatus } from "@/lib/types";
import { formatCurrency, formatDate } from "@/lib/utils";

// =====================================================
// Admin Flights Management — CRUD + Status Control
// =====================================================

const ALL_STATUSES: FlightStatus[] = [
  "scheduled", "boarding", "in_air", "landed", "delayed", "cancelled"
];

const statusColors: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-700 border-blue-200",
  boarding: "bg-amber-100 text-amber-700 border-amber-200",
  in_air: "bg-emerald-100 text-emerald-700 border-emerald-200",
  landed: "bg-slate-100 text-slate-700 border-slate-200",
  delayed: "bg-red-100 text-red-700 border-red-200",
  cancelled: "bg-gray-200 text-gray-600 border-gray-300",
};

const statusLabels: Record<string, string> = {
  scheduled: "Scheduled",
  boarding: "Boarding",
  in_air: "In Air",
  landed: "Landed",
  delayed: "Delayed",
  cancelled: "Cancelled",
};

export default function FlightsManagementPage() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const data = await getAllFlights();
        setFlights(data);
      } catch {
        // Handle error
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleStatusUpdate = async (flightId: string, newStatus: FlightStatus) => {
    setUpdatingId(flightId);
    setOpenDropdown(null);
    try {
      const updated = await updateFlightStatus(flightId, newStatus);
      setFlights((prev) =>
        prev.map((f) => (f.id === flightId ? { ...f, status: updated.status } : f))
      );
      setToast({ message: `Flight status updated to ${statusLabels[newStatus]}`, type: "success" });
    } catch {
      setToast({ message: "Failed to update flight status", type: "error" });
    } finally {
      setUpdatingId(null);
      setTimeout(() => setToast(null), 3000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] gap-3">
        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
        <span className="text-slate-500">Loading flights...</span>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -20, x: "-50%" }}
            className={`fixed top-20 left-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-xl shadow-lg text-sm font-semibold ${
              toast.type === "success"
                ? "bg-emerald-500 text-white"
                : "bg-red-500 text-white"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4" />
            ) : (
              <AlertTriangle className="w-4 h-4" />
            )}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black text-slate-900">Manage Flights</h1>
            <p className="text-slate-500 mt-1">{flights.length} flights in system</p>
          </div>
          <Button variant="primary">
            <Plane className="w-4 h-4" />
            Add Flight
          </Button>
        </div>
      </motion.div>

      {/* Flight Cards */}
      <div className="space-y-4">
        {flights.map((flight, i) => (
          <motion.div
            key={flight.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow"
          >
            <div className="flex flex-col lg:flex-row lg:items-center gap-6">
              {/* Flight Info */}
              <div className="flex items-center gap-4 flex-1">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <Plane className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="text-lg font-black text-slate-900">{flight.flight_number}</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColors[flight.status]}`}>
                      {updatingId === flight.id ? (
                        <Loader2 className="w-3 h-3 animate-spin inline" />
                      ) : (
                        statusLabels[flight.status]
                      )}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500">{flight.airline} • {flight.aircraft_type}</p>
                </div>
              </div>

              {/* Route */}
              <div className="flex items-center gap-4 min-w-[200px]">
                <div>
                  <p className="text-xl font-black text-slate-900">{flight.origin_code}</p>
                  <p className="text-xs text-slate-500">{flight.origin}</p>
                </div>
                <div className="flex-1 h-px bg-slate-200 relative min-w-[40px]">
                  <Plane className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 text-blue-500" />
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-slate-900">{flight.destination_code}</p>
                  <p className="text-xs text-slate-500">{flight.destination}</p>
                </div>
              </div>

              {/* Details */}
              <div className="flex items-center gap-6 text-sm">
                <div>
                  <p className="text-xs text-slate-400">Departs</p>
                  <p className="font-semibold text-slate-700">{formatDate(flight.departure_time)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Gate</p>
                  <p className="font-semibold text-slate-700">{flight.gate || "TBA"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Price</p>
                  <p className="font-bold text-emerald-600">{formatCurrency(flight.base_price)}</p>
                </div>
              </div>

              {/* Status Dropdown */}
              <div className="relative">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setOpenDropdown(openDropdown === flight.id ? null : flight.id)
                  }
                  className="min-w-[160px] justify-between"
                >
                  Change Status
                  <ChevronDown className={`w-4 h-4 transition-transform ${
                    openDropdown === flight.id ? "rotate-180" : ""
                  }`} />
                </Button>

                <AnimatePresence>
                  {openDropdown === flight.id && (
                    <motion.div
                      initial={{ opacity: 0, y: -5, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -5, scale: 0.95 }}
                      className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl border border-slate-200 shadow-xl z-20 overflow-hidden"
                    >
                      {ALL_STATUSES.map((status) => (
                        <button
                          key={status}
                          onClick={() => handleStatusUpdate(flight.id, status)}
                          disabled={flight.status === status}
                          className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors flex items-center gap-2 ${
                            flight.status === status
                              ? "bg-blue-50 text-blue-600 cursor-default"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <div className={`w-2 h-2 rounded-full ${
                            statusColors[status].split(" ")[0].replace("bg-", "bg-")
                          }`} />
                          {statusLabels[status]}
                          {flight.status === status && (
                            <CheckCircle2 className="w-3.5 h-3.5 ml-auto" />
                          )}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
