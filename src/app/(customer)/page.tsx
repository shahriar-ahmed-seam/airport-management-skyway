"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Search, MapPin, Calendar, Sparkles, ArrowRight, Plane, Globe, Shield, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import FlightCard from "@/components/FlightCard";
import { getAISuggestions } from "@/lib/services/aiSuggestionService";
import { useBookingStore } from "@/store/bookingStore";
import type { AISuggestion, Flight } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

// =====================================================
// Landing Page — Hero + Search + AI Suggestions
// =====================================================

const POPULAR_ROUTES = [
  { from: "New York", to: "London", code: "JFK → LHR" },
  { from: "Los Angeles", to: "Tokyo", code: "LAX → NRT" },
  { from: "San Francisco", to: "Paris", code: "SFO → CDG" },
  { from: "Chicago", to: "Dubai", code: "ORD → DXB" },
];

const STATS = [
  { label: "Flights Daily", value: "2,400+", icon: Plane },
  { label: "Destinations", value: "180+", icon: Globe },
  { label: "Safe Journeys", value: "99.9%", icon: Shield },
  { label: "Avg Rating", value: "4.9★", icon: Star },
];

export default function LandingPage() {
  const router = useRouter();
  const { setSearchParams, selectFlight } = useBookingStore();
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await getAISuggestions();
        setSuggestions(data);
      } catch {
        // Fail silently
      } finally {
        setLoadingSuggestions(false);
      }
    })();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(origin, destination, date);
    router.push(`/search?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&date=${date}`);
  };

  const handleFlightSelect = (flight: Flight) => {
    selectFlight(flight);
    router.push(`/booking/${flight.id}`);
  };

  const handlePopularRoute = (from: string, to: string) => {
    setOrigin(from);
    setDestination(to);
    setSearchParams(from, to, "");
    router.push(`/search?origin=${encodeURIComponent(from)}&destination=${encodeURIComponent(to)}`);
  };

  return (
    <div className="min-h-screen">
      {/* ================================================= */}
      {/* Hero Section */}
      {/* ================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 pt-20 pb-32">
        {/* Cinematic 4K aviation hero (Unsplash) */}
        <Image
          src="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2880&q=75"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/85 via-blue-950/70 to-indigo-950/80" />
        {/* Mesh Background */}
        <div className="absolute inset-0 mesh-gradient opacity-30" />

        {/* Floating Orbs */}
        <motion.div
          animate={{ y: [0, -30, 0], x: [0, 20, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 right-[20%] w-72 h-72 rounded-full bg-blue-500/10 blur-3xl"
        />
        <motion.div
          animate={{ y: [0, 20, 0], x: [0, -15, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-10 left-[10%] w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Text */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-300 text-sm font-medium mb-6"
            >
              <Sparkles className="w-4 h-4" />
              AI-Powered Flight Search
            </motion.div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black text-white leading-tight tracking-tight">
              Your Journey{" "}
              <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">
                Starts Here
              </span>
            </h1>
            <p className="mt-6 text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Book flights to 180+ destinations worldwide with real-time pricing,
              interactive seat selection, and AI-powered recommendations.
            </p>
          </motion.div>

          {/* Search Card */}
          <motion.form
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            onSubmit={handleSearch}
            className="relative max-w-4xl mx-auto"
          >
            <div className="glass rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/20">
              <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-4 items-end">
                {/* Origin */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-2">
                    <MapPin className="w-3.5 h-3.5 text-blue-500" />
                    FROM
                  </label>
                  <Input
                    placeholder="City or Airport"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="h-12 bg-white/80 border-slate-200"
                  />
                </div>

                {/* Destination */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-2">
                    <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                    TO
                  </label>
                  <Input
                    placeholder="City or Airport"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="h-12 bg-white/80 border-slate-200"
                  />
                </div>

                {/* Date */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-2">
                    <Calendar className="w-3.5 h-3.5 text-emerald-500" />
                    DATE
                  </label>
                  <Input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="h-12 bg-white/80 border-slate-200"
                  />
                </div>

                {/* Search Button */}
                <Button variant="primary" size="lg" type="submit" className="h-12">
                  <Search className="w-5 h-5" />
                  <span className="hidden sm:inline">Search</span>
                </Button>
              </div>
            </div>
          </motion.form>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-16 max-w-3xl mx-auto"
          >
            {STATS.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + i * 0.1 }}
                className="text-center"
              >
                <div className="flex justify-center mb-2">
                  <stat.icon className="w-5 h-5 text-blue-400" />
                </div>
                <p className="text-2xl font-black text-white">{stat.value}</p>
                <p className="text-xs text-slate-500 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ================================================= */}
      {/* Popular Routes */}
      {/* ================================================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-2xl font-black text-slate-900 mb-2">Popular Routes</h2>
          <p className="text-slate-500 mb-8">Most booked destinations this month</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {POPULAR_ROUTES.map((route, i) => (
            <motion.button
              key={route.code}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4, boxShadow: "0 10px 40px -10px rgba(0,0,0,0.1)" }}
              onClick={() => handlePopularRoute(route.from, route.to)}
              className="group p-5 rounded-2xl bg-white border border-slate-200 text-left transition-colors hover:border-blue-200"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                  {route.code}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-500 transition-colors" />
              </div>
              <p className="font-bold text-slate-900">{route.from}</p>
              <p className="text-sm text-slate-500">to {route.to}</p>
            </motion.button>
          ))}
        </div>
      </section>

      {/* ================================================= */}
      {/* AI Suggestions */}
      {/* ================================================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-center gap-3 mb-2"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">AI Suggestions for You</h2>
        </motion.div>
        <p className="text-slate-500 mb-8 ml-11">Personalized recommendations based on your travel preferences</p>

        {loadingSuggestions ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-64 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AnimatePresence>
              {suggestions.map((suggestion, i) => (
                <motion.div
                  key={suggestion.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="relative"
                >
                  {/* AI Reason Badge */}
                  <div className="absolute -top-3 left-6 z-10 glass rounded-full px-4 py-1.5 flex items-center gap-2 shadow-lg">
                    <Sparkles className="w-3.5 h-3.5 text-violet-500" />
                    <span className="text-xs font-semibold text-slate-700 max-w-[250px] truncate">
                      {suggestion.reason}
                    </span>
                    {suggestion.savings && (
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                        Save {formatCurrency(suggestion.savings)}
                      </span>
                    )}
                  </div>

                  <div className="pt-2">
                    <FlightCard
                      flight={suggestion.flight}
                      onSelect={handleFlightSelect}
                    />
                  </div>

                  {/* Confidence Bar */}
                  <div className="mt-2 px-6 flex items-center gap-2">
                    <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${suggestion.confidence * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                        className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full"
                      />
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">
                      {Math.round(suggestion.confidence * 100)}% match
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </div>
  );
}
