"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MapPin, Calendar, Filter, SlidersHorizontal, Loader2, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import FlightCard from "@/components/FlightCard";
import { searchFlights } from "@/lib/services/flightService";
import { useBookingStore } from "@/store/bookingStore";
import type { Flight } from "@/lib/types";

// =====================================================
// Flight Search Page
// =====================================================

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { selectFlight } = useBookingStore();

  const [origin, setOrigin] = useState(searchParams.get("origin") || "");
  const [destination, setDestination] = useState(searchParams.get("destination") || "");
  const [date, setDate] = useState(searchParams.get("date") || "");
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [sortBy, setSortBy] = useState<"price" | "departure" | "duration">("price");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const fetchFlights = async () => {
    setLoading(true);
    try {
      const results = await searchFlights({ origin, destination, date });
      setFlights(results);
      setSearched(true);
    } catch {
      setFlights([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get("origin") || searchParams.get("destination")) {
      fetchFlights();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/search?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&date=${date}`);
    fetchFlights();
  };

  const handleFlightSelect = (flight: Flight) => {
    selectFlight(flight);
    router.push(`/booking/${flight.id}`);
  };

  // Sort and filter
  const processedFlights = flights
    .filter((f) => filterStatus === "all" || f.status === filterStatus)
    .sort((a, b) => {
      if (sortBy === "price") return a.base_price - b.base_price;
      if (sortBy === "departure")
        return new Date(a.departure_time).getTime() - new Date(b.departure_time).getTime();
      // duration
      const durA = new Date(a.arrival_time).getTime() - new Date(a.departure_time).getTime();
      const durB = new Date(b.arrival_time).getTime() - new Date(b.departure_time).getTime();
      return durA - durB;
    });

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-black text-slate-900 mb-6"
          >
            Search Flights
          </motion.h1>

          {/* Search Form */}
          <motion.form
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            onSubmit={handleSearch}
            className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-4 items-end"
          >
            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-2">
                <MapPin className="w-3.5 h-3.5 text-blue-500" />
                FROM
              </label>
              <Input
                placeholder="City or Airport Code"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-2">
                <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                TO
              </label>
              <Input
                placeholder="City or Airport Code"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-2">
                <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                DATE
              </label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <Button variant="primary" type="submit" className="h-11">
              <Search className="w-4 h-4" />
              Search
            </Button>
          </motion.form>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sort & Filter Bar */}
        {searched && flights.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-wrap items-center gap-4 mb-6"
          >
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Filter className="w-4 h-4" />
              <span className="font-semibold">{processedFlights.length} flights</span>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <SlidersHorizontal className="w-4 h-4 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="text-sm bg-white border border-slate-200 rounded-xl px-3 py-2 font-medium text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="price">Price: Low to High</option>
                <option value="departure">Earliest Departure</option>
                <option value="duration">Shortest Duration</option>
              </select>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="text-sm bg-white border border-slate-200 rounded-xl px-3 py-2 font-medium text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="all">All Status</option>
                <option value="scheduled">Scheduled</option>
                <option value="boarding">Boarding</option>
                <option value="delayed">Delayed</option>
              </select>
            </div>
          </motion.div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Loader2 className="w-8 h-8 text-blue-500" />
            </motion.div>
            <p className="text-slate-500 text-sm">Searching for the best flights...</p>
          </div>
        )}

        {/* No Results */}
        {searched && !loading && processedFlights.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-24 gap-4"
          >
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Plane className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No flights found</h3>
            <p className="text-sm text-slate-500">Try adjusting your search criteria</p>
          </motion.div>
        )}

        {/* Flight Results */}
        <div className="space-y-4">
          <AnimatePresence>
            {processedFlights.map((flight, i) => (
              <motion.div
                key={flight.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <FlightCard
                  flight={flight}
                  onSelect={handleFlightSelect}
                  showStatus
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
