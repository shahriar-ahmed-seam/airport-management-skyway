"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  DollarSign, Plane, Ticket, Users, TrendingUp, TrendingDown, Activity,
  Loader2,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import AdminRadar from "@/components/AdminRadar";
import { getAllFlights } from "@/lib/services/flightService";
import { getAllBookings } from "@/lib/services/bookingService";
import type { Flight, Booking, DashboardKPIs, RevenueDataPoint } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";

// =====================================================
// Admin Command Center — Dashboard
// =====================================================

const MOCK_REVENUE_DATA: RevenueDataPoint[] = [
  { date: "Mon", revenue: 12400, bookings: 23 },
  { date: "Tue", revenue: 18200, bookings: 34 },
  { date: "Wed", revenue: 15800, bookings: 28 },
  { date: "Thu", revenue: 22100, bookings: 41 },
  { date: "Fri", revenue: 28900, bookings: 52 },
  { date: "Sat", revenue: 31200, bookings: 58 },
  { date: "Sun", revenue: 24600, bookings: 44 },
];

function computeKPIs(flights: Flight[], bookings: Booking[]): DashboardKPIs {
  const totalRevenue = bookings.reduce((sum, b) => sum + b.total_amount, 0);
  const activeFlights = flights.filter(
    (f) => f.status === "scheduled" || f.status === "boarding" || f.status === "in_air"
  ).length;
  const today = new Date().toDateString();
  const bookingsToday = bookings.filter(
    (b) => new Date(b.created_at).toDateString() === today
  ).length;
  return {
    totalRevenue,
    revenueChange: 12.5,
    activeFlights,
    flightsChange: 3.2,
    bookingsToday,
    bookingsChange: -2.1,
    totalPassengers: bookings.length * 1,
    passengersChange: 8.7,
  };
}

const statusColors: Record<string, string> = {
  scheduled: "bg-blue-100 text-blue-700",
  boarding: "bg-amber-100 text-amber-700",
  in_air: "bg-emerald-100 text-emerald-700",
  landed: "bg-slate-100 text-slate-700",
  delayed: "bg-red-100 text-red-700",
  cancelled: "bg-gray-100 text-gray-500",
};

const statusLabels: Record<string, string> = {
  scheduled: "Scheduled",
  boarding: "Boarding",
  in_air: "In Air",
  landed: "Landed",
  delayed: "Delayed",
  cancelled: "Cancelled",
};

export default function AdminDashboard() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [f, b] = await Promise.all([getAllFlights(), getAllBookings()]);
        setFlights(f);
        setBookings(b);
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
        <span className="text-slate-500">Loading dashboard...</span>
      </div>
    );
  }

  const kpis = computeKPIs(flights, bookings);

  const KPI_CARDS = [
    {
      label: "Total Revenue",
      value: formatCurrency(kpis.totalRevenue),
      change: kpis.revenueChange,
      icon: DollarSign,
      color: "from-emerald-500 to-teal-500",
      shadow: "shadow-emerald-500/20",
    },
    {
      label: "Active Flights",
      value: kpis.activeFlights.toString(),
      change: kpis.flightsChange,
      icon: Plane,
      color: "from-blue-500 to-indigo-500",
      shadow: "shadow-blue-500/20",
    },
    {
      label: "Bookings Today",
      value: kpis.bookingsToday.toString(),
      change: kpis.bookingsChange,
      icon: Ticket,
      color: "from-violet-500 to-purple-500",
      shadow: "shadow-violet-500/20",
    },
    {
      label: "Total Passengers",
      value: kpis.totalPassengers.toString(),
      change: kpis.passengersChange,
      icon: Users,
      color: "from-amber-500 to-orange-500",
      shadow: "shadow-amber-500/20",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="text-3xl font-black text-slate-900">Command Center</h1>
          <p className="text-slate-500 mt-1">Real-time airport operations overview</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-semibold text-emerald-600">Live</span>
        </div>
      </motion.div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {KPI_CARDS.map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -2, transition: { duration: 0.2 } }}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${kpi.color} flex items-center justify-center shadow-lg ${kpi.shadow}`}>
                <kpi.icon className="w-5 h-5 text-white" />
              </div>
              <div className={`flex items-center gap-1 text-xs font-semibold ${
                kpi.change >= 0 ? "text-emerald-600" : "text-red-500"
              }`}>
                {kpi.change >= 0 ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5" />
                )}
                {Math.abs(kpi.change)}%
              </div>
            </div>
            <p className="text-2xl font-black text-slate-900">{kpi.value}</p>
            <p className="text-xs text-slate-500 mt-1">{kpi.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts + Radar Row */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 mb-8">
        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Revenue Overview</h3>
              <p className="text-xs text-slate-500">Last 7 days performance</p>
            </div>
            <Activity className="w-5 h-5 text-slate-400" />
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_REVENUE_DATA}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="bookingsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                  tickFormatter={(value: number) => `$${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 20px -5px rgba(0,0,0,0.1)",
                    fontSize: "13px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fill="url(#revenueGradient)"
                />
                <Area
                  type="monotone"
                  dataKey="bookings"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  fill="url(#bookingsGradient)"
                  yAxisId={0}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Live Radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-slate-950 rounded-2xl border border-slate-800 p-6 shadow-sm flex flex-col"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-white">Live Radar</h3>
              <p className="text-xs text-slate-500">Active flight tracking</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs text-emerald-400 font-mono">
                {flights.filter((f) => f.status === "in_air" || f.status === "boarding").length} active
              </span>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center">
            <AdminRadar />
          </div>
        </motion.div>
      </div>

      {/* Live Flights Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
      >
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-slate-900">All Flights</h3>
            <p className="text-xs text-slate-500">{flights.length} total flights</p>
          </div>
          <Link
            href="/dashboard/flights"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
          >
            Manage Flights →
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">Flight</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">Route</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">Departure</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">Aircraft</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">Gate</th>
                <th className="text-left text-xs font-semibold text-slate-500 px-6 py-3">Status</th>
                <th className="text-right text-xs font-semibold text-slate-500 px-6 py-3">Price</th>
              </tr>
            </thead>
            <tbody>
              {flights.map((flight, i) => (
                <motion.tr
                  key={flight.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 + i * 0.05 }}
                  className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <p className="font-bold text-slate-900 text-sm">{flight.flight_number}</p>
                    <p className="text-xs text-slate-500">{flight.airline}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-semibold text-slate-900">
                      {flight.origin_code} → {flight.destination_code}
                    </p>
                    <p className="text-xs text-slate-500">
                      {flight.origin} → {flight.destination}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-slate-700">
                      {new Date(flight.departure_time).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(flight.departure_time).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    {flight.aircraft_type}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-slate-700">
                    {flight.gate || "—"}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${statusColors[flight.status]}`}>
                      {statusLabels[flight.status]}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <p className="text-sm font-bold text-emerald-600">
                      {formatCurrency(flight.base_price)}
                    </p>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
