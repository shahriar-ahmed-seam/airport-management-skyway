"use client";

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import type { SeatInfo } from "@/lib/types";
import { useBookingStore } from "@/store/bookingStore";

// =====================================================
// Interactive Airplane Seat Map
// =====================================================

interface SeatSelectorProps {
  totalRows?: number;
  seatsPerSide?: number;
  occupiedSeats: string[];
  basePrice: number;
  onSeatSelect?: (seat: SeatInfo | null) => void;
}

const COLUMNS_LEFT = ["A", "B", "C"];
const COLUMNS_RIGHT = ["D", "E", "F"];
const ALL_COLUMNS = [...COLUMNS_LEFT, ...COLUMNS_RIGHT];

function getSeatType(row: number): "first" | "business" | "economy" {
  if (row <= 3) return "first";
  if (row <= 8) return "business";
  return "economy";
}

function getSeatPrice(basePrice: number, type: "first" | "business" | "economy"): number {
  switch (type) {
    case "first": return Math.round(basePrice * 2.5);
    case "business": return Math.round(basePrice * 1.6);
    case "economy": return basePrice;
  }
}

const seatTypeColors = {
  first: {
    available: "bg-amber-100 border-amber-400 hover:bg-amber-200 hover:border-amber-500 text-amber-800",
    occupied: "bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed",
    selected: "bg-amber-500 border-amber-600 text-white shadow-lg shadow-amber-500/30",
  },
  business: {
    available: "bg-sky-100 border-sky-400 hover:bg-sky-200 hover:border-sky-500 text-sky-800",
    occupied: "bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed",
    selected: "bg-sky-500 border-sky-600 text-white shadow-lg shadow-sky-500/30",
  },
  economy: {
    available: "bg-emerald-50 border-emerald-400 hover:bg-emerald-100 hover:border-emerald-500 text-emerald-800",
    occupied: "bg-gray-200 border-gray-300 text-gray-400 cursor-not-allowed",
    selected: "bg-emerald-500 border-emerald-600 text-white shadow-lg shadow-emerald-500/30",
  },
};

export default function SeatSelector({
  totalRows = 25,
  occupiedSeats,
  basePrice,
  onSeatSelect,
}: SeatSelectorProps) {
  const { selectedSeat, selectSeat } = useBookingStore();
  const [hoveredSeat, setHoveredSeat] = useState<string | null>(null);

  const occupiedSet = useMemo(() => new Set(occupiedSeats), [occupiedSeats]);

  const seats = useMemo(() => {
    const seatMap: SeatInfo[][] = [];
    for (let row = 1; row <= totalRows; row++) {
      const rowSeats: SeatInfo[] = ALL_COLUMNS.map((col) => {
        const label = `${row}${col}`;
        const type = getSeatType(row);
        return {
          id: label,
          label,
          row,
          column: col,
          isAvailable: !occupiedSet.has(label),
          isSelected: selectedSeat?.label === label,
          price: getSeatPrice(basePrice, type),
          type,
        };
      });
      seatMap.push(rowSeats);
    }
    return seatMap;
  }, [totalRows, occupiedSet, basePrice, selectedSeat]);

  const handleSeatClick = useCallback(
    (seat: SeatInfo) => {
      if (!seat.isAvailable) return;
      const newSeat = selectedSeat?.label === seat.label ? null : seat;
      selectSeat(newSeat);
      onSeatSelect?.(newSeat);
    },
    [selectedSeat, selectSeat, onSeatSelect]
  );

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-6 mb-8">
        <LegendItem color="bg-emerald-100 border-emerald-400" label="Economy" />
        <LegendItem color="bg-sky-100 border-sky-400" label="Business" />
        <LegendItem color="bg-amber-100 border-amber-400" label="First Class" />
        <LegendItem color="bg-gray-200 border-gray-300" label="Occupied" />
        <LegendItem color="bg-emerald-500 border-emerald-600" label="Selected" />
      </div>

      {/* Airplane Body */}
      <div className="relative">
        {/* Fuselage Shape */}
        <div className="absolute inset-0 -mx-8 bg-gradient-to-b from-slate-100 via-white to-slate-100 rounded-[60px] border border-slate-200 -z-10" />

        {/* Nose */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center mb-6 pt-6"
        >
          <div className="w-24 h-12 bg-gradient-to-b from-slate-300 to-slate-200 rounded-t-full border border-slate-300 flex items-center justify-center">
            <span className="text-[10px] font-bold text-slate-500 tracking-widest">FRONT</span>
          </div>
        </motion.div>

        {/* Column Headers */}
        <div className="grid grid-cols-[repeat(3,1fr)_60px_repeat(3,1fr)] gap-1 px-6 mb-2">
          {COLUMNS_LEFT.map((c) => (
            <div key={c} className="text-center text-xs font-bold text-slate-400">{c}</div>
          ))}
          <div />
          {COLUMNS_RIGHT.map((c) => (
            <div key={c} className="text-center text-xs font-bold text-slate-400">{c}</div>
          ))}
        </div>

        {/* Seat Rows */}
        <div className="space-y-1 px-6 pb-8">
          <AnimatePresence>
            {seats.map((row, rowIdx) => {
              const seatType = getSeatType(rowIdx + 1);
              const isClassDivider =
                rowIdx === 3 || rowIdx === 8;

              return (
                <div key={rowIdx}>
                  {isClassDivider && (
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      className="h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent my-3"
                    />
                  )}
                  <div className="grid grid-cols-[repeat(3,1fr)_60px_repeat(3,1fr)] gap-1 items-center">
                    {/* Left seats */}
                    {row.slice(0, 3).map((seat) => (
                      <SeatButton
                        key={seat.id}
                        seat={seat}
                        seatType={seatType}
                        isHovered={hoveredSeat === seat.label}
                        onClick={() => handleSeatClick(seat)}
                        onMouseEnter={() => setHoveredSeat(seat.label)}
                        onMouseLeave={() => setHoveredSeat(null)}
                      />
                    ))}

                    {/* Aisle / Row Number */}
                    <div className="flex items-center justify-center">
                      <span className="text-xs font-mono text-slate-400 select-none">
                        {rowIdx + 1}
                      </span>
                    </div>

                    {/* Right seats */}
                    {row.slice(3).map((seat) => (
                      <SeatButton
                        key={seat.id}
                        seat={seat}
                        seatType={seatType}
                        isHovered={hoveredSeat === seat.label}
                        onClick={() => handleSeatClick(seat)}
                        onMouseEnter={() => setHoveredSeat(seat.label)}
                        onMouseLeave={() => setHoveredSeat(null)}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Tail */}
        <div className="flex justify-center pb-4">
          <div className="w-16 h-8 bg-gradient-to-t from-slate-300 to-slate-200 rounded-b-full border border-slate-300 flex items-center justify-center">
            <span className="text-[9px] font-bold text-slate-500 tracking-widest">REAR</span>
          </div>
        </div>
      </div>

      {/* Seat Tooltip */}
      <AnimatePresence>
        {hoveredSeat && (() => {
          const row = seats.find((r) => r.some((s) => s.label === hoveredSeat));
          const seat = row?.find((s) => s.label === hoveredSeat);
          if (!seat || !seat.isAvailable) return null;
          return (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-5 py-3 rounded-xl shadow-2xl text-sm"
            >
              <span className="font-bold">Seat {seat.label}</span>
              <span className="mx-2 text-slate-400">•</span>
              <span className="capitalize">{seat.type}</span>
              <span className="mx-2 text-slate-400">•</span>
              <span className="text-emerald-400 font-semibold">${seat.price}</span>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}

// =====================================================
// Seat Button Component
// =====================================================

function SeatButton({
  seat,
  seatType,
  isHovered,
  onClick,
  onMouseEnter,
  onMouseLeave,
}: {
  seat: SeatInfo;
  seatType: "first" | "business" | "economy";
  isHovered: boolean;
  onClick: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  const state = seat.isSelected
    ? "selected"
    : seat.isAvailable
      ? "available"
      : "occupied";

  const colors = seatTypeColors[seatType][state];

  return (
    <motion.button
      whileHover={seat.isAvailable ? { scale: 1.15, zIndex: 10 } : {}}
      whileTap={seat.isAvailable ? { scale: 0.95 } : {}}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: isHovered && seat.isAvailable ? 1.1 : 1 }}
      transition={{ delay: (seat.row * 0.02) + (COLUMNS_LEFT.indexOf(seat.column) >= 0 ? 0 : 0.01), duration: 0.2 }}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      disabled={!seat.isAvailable}
      className={cn(
        "aspect-square rounded-lg border-2 flex items-center justify-center text-[10px] font-bold transition-colors duration-150",
        seatType === "first" ? "min-h-[44px]" : seatType === "business" ? "min-h-[38px]" : "min-h-[32px]",
        colors,
        seat.isAvailable && "cursor-pointer",
      )}
      aria-label={`Seat ${seat.label}, ${seat.type} class, ${seat.isAvailable ? `$${seat.price}` : "occupied"}`}
    >
      {!seat.isAvailable ? "✕" : seat.isSelected ? "✓" : ""}
    </motion.button>
  );
}

// =====================================================
// Legend Item
// =====================================================

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className={cn("w-5 h-5 rounded border-2", color)} />
      <span className="text-xs text-slate-600 font-medium">{label}</span>
    </div>
  );
}
