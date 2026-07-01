"use client";

import { motion } from "framer-motion";
import { Plane, Clock, MapPin, ArrowRight } from "lucide-react";
import type { Flight } from "@/lib/types";
import { formatCurrency, formatDate, cn } from "@/lib/utils";

// =====================================================
// Flight Card with Framer Motion
// =====================================================

interface FlightCardProps {
  flight: Flight;
  onSelect?: (flight: Flight) => void;
  compact?: boolean;
  showStatus?: boolean;
}

const statusColors: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-700 border-blue-200",
  boarding: "bg-amber-100 text-amber-700 border-amber-200",
  in_air: "bg-emerald-100 text-emerald-700 border-emerald-200",
  landed: "bg-slate-100 text-slate-700 border-slate-200",
  delayed: "bg-red-100 text-red-700 border-red-200",
  cancelled: "bg-gray-100 text-gray-700 border-gray-200 line-through",
};

const statusLabels: Record<string, string> = {
  scheduled: "Scheduled",
  boarding: "Boarding",
  in_air: "In Air",
  landed: "Landed",
  delayed: "Delayed",
  cancelled: "Cancelled",
};

function getDuration(departure: string, arrival: string): string {
  const diff = new Date(arrival).getTime() - new Date(departure).getTime();
  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  return `${hours}h ${minutes}m`;
}

export default function FlightCard({ flight, onSelect, compact = false, showStatus = false }: FlightCardProps) {
  const duration = getDuration(flight.departure_time, flight.arrival_time);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{
        y: -4,
        boxShadow: "0 20px 60px -15px rgba(0, 0, 0, 0.15)",
        transition: { duration: 0.2 },
      }}
      className={cn(
        "group relative bg-white rounded-2xl border border-slate-200 overflow-hidden transition-colors",
        "hover:border-slate-300",
        compact ? "p-4" : "p-6",
        onSelect && "cursor-pointer"
      )}
      onClick={() => onSelect?.(flight)}
    >
      {/* Gradient top accent */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="flex items-start justify-between">
        {/* Route Info */}
        <div className="flex-1">
          {/* Airline & Flight Number */}
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Plane className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{flight.airline}</p>
              <p className="text-xs text-slate-500">{flight.flight_number} • {flight.aircraft_type}</p>
            </div>
            {showStatus && (
              <span className={cn(
                "ml-auto px-3 py-1 rounded-full text-xs font-semibold border",
                statusColors[flight.status]
              )}>
                {statusLabels[flight.status]}
              </span>
            )}
          </div>

          {/* Route Visual */}
          <div className="flex items-center gap-3">
            {/* Origin */}
            <div className="flex-1">
              <p className="text-2xl font-black text-slate-900 tracking-tight">
                {flight.origin_code}
              </p>
              <div className="flex items-center gap-1 mt-1">
                <MapPin className="w-3 h-3 text-slate-400" />
                <p className="text-xs text-slate-500 truncate">{flight.origin}</p>
              </div>
              <p className="text-sm font-semibold text-slate-700 mt-1">
                {formatDate(flight.departure_time)}
              </p>
            </div>

            {/* Flight Path Visual */}
            <div className="flex flex-col items-center gap-1 px-4 min-w-[120px]">
              <div className="flex items-center gap-1 text-xs text-slate-400">
                <Clock className="w-3 h-3" />
                {duration}
              </div>
              <div className="relative w-full h-[2px] bg-slate-200">
                <motion.div
                  className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-blue-500"
                  initial={{ left: "0%" }}
                  animate={{ left: "100%" }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                />
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-400" />
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-slate-400" />
              </div>
              <p className="text-[10px] text-slate-400">Direct Flight</p>
            </div>

            {/* Destination */}
            <div className="flex-1 text-right">
              <p className="text-2xl font-black text-slate-900 tracking-tight">
                {flight.destination_code}
              </p>
              <div className="flex items-center gap-1 mt-1 justify-end">
                <p className="text-xs text-slate-500 truncate">{flight.destination}</p>
                <MapPin className="w-3 h-3 text-slate-400" />
              </div>
              <p className="text-sm font-semibold text-slate-700 mt-1">
                {formatDate(flight.arrival_time)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Price & Action */}
      <div className="flex items-center justify-between mt-5 pt-4 border-t border-slate-100">
        <div>
          {flight.gate && (
            <p className="text-xs text-slate-400">Gate <span className="font-bold text-slate-600">{flight.gate}</span></p>
          )}
          <p className="text-xs text-slate-400 mt-0.5">
            {flight.total_seats} seats total
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs text-slate-400">From</p>
            <p className="text-2xl font-black bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              {formatCurrency(flight.base_price)}
            </p>
          </div>

          {onSelect && (
            <motion.div
              whileHover={{ x: 4 }}
              className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center group-hover:bg-blue-600 transition-colors"
            >
              <ArrowRight className="w-5 h-5 text-white" />
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
