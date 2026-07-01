"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

// =====================================================
// Decorative Radar Sweep Animation
// =====================================================

interface RadarBlip {
  id: string;
  x: number;
  y: number;
  label: string;
  delay: number;
}

const BLIPS: RadarBlip[] = [
  { id: "b1", x: 30, y: 25, label: "SW-1001", delay: 0 },
  { id: "b2", x: 65, y: 40, label: "SW-1002", delay: 0.5 },
  { id: "b3", x: 45, y: 70, label: "SW-1003", delay: 1.0 },
  { id: "b4", x: 75, y: 20, label: "SW-1004", delay: 1.5 },
  { id: "b5", x: 20, y: 60, label: "SW-1005", delay: 2.0 },
  { id: "b6", x: 55, y: 50, label: "SW-1007", delay: 2.3 },
];

export default function AdminRadar() {
  const [angle, setAngle] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setAngle((prev) => (prev + 1.5) % 360);
    }, 30);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-full aspect-square max-w-[400px] mx-auto">
      {/* Outer Glow */}
      <div className="absolute inset-0 rounded-full bg-emerald-500/5 blur-xl" />

      {/* Radar Container */}
      <div className="absolute inset-2 rounded-full bg-slate-950 border border-emerald-500/20 overflow-hidden">
        {/* Grid Circles */}
        {[25, 50, 75].map((r) => (
          <div
            key={r}
            className="absolute border border-emerald-500/10 rounded-full"
            style={{
              width: `${r}%`,
              height: `${r}%`,
              top: `${(100 - r) / 2}%`,
              left: `${(100 - r) / 2}%`,
            }}
          />
        ))}

        {/* Cross Lines */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-full h-px bg-emerald-500/10" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-px h-full bg-emerald-500/10" />
        </div>

        {/* Sweep Line */}
        <motion.div
          className="absolute top-1/2 left-1/2 origin-left"
          style={{
            width: "50%",
            height: "2px",
            rotate: angle,
            translateX: "0%",
            translateY: "-50%",
          }}
        >
          <div className="w-full h-full bg-gradient-to-r from-emerald-400/80 to-transparent" />
        </motion.div>

        {/* Sweep Cone (trail) */}
        <div
          className="absolute top-0 left-0 w-full h-full"
          style={{
            background: `conic-gradient(
              from ${angle - 30}deg at 50% 50%,
              transparent 0deg,
              rgba(16, 185, 129, 0.08) 15deg,
              rgba(16, 185, 129, 0.03) 25deg,
              transparent 30deg
            )`,
          }}
        />

        {/* Center Dot */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50">
          <div className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-50" />
        </div>

        {/* Flight Blips */}
        {BLIPS.map((blip) => (
          <RadarBlipDot key={blip.id} blip={blip} />
        ))}
      </div>

      {/* Labels */}
      <div className="absolute -top-1 left-1/2 -translate-x-1/2 text-[10px] text-emerald-500/60 font-mono">N</div>
      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] text-emerald-500/60 font-mono">S</div>
      <div className="absolute top-1/2 -left-2 -translate-y-1/2 text-[10px] text-emerald-500/60 font-mono">W</div>
      <div className="absolute top-1/2 -right-2 -translate-y-1/2 text-[10px] text-emerald-500/60 font-mono">E</div>
    </div>
  );
}

function RadarBlipDot({ blip }: { blip: RadarBlip }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: [0, 1, 1, 0.5], scale: [0, 1.2, 1, 1] }}
      transition={{
        duration: 4,
        repeat: Infinity,
        delay: blip.delay,
        ease: "easeInOut",
      }}
      className="absolute group"
      style={{
        left: `${blip.x}%`,
        top: `${blip.y}%`,
      }}
    >
      {/* Blip Ring */}
      <motion.div
        animate={{
          scale: [1, 2.5],
          opacity: [0.6, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          delay: blip.delay,
        }}
        className="absolute -inset-1 rounded-full bg-emerald-400/30"
      />
      {/* Blip Dot */}
      <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50 relative z-10" />
      {/* Label */}
      <div className="absolute -top-5 left-3 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
        <span className="text-[10px] font-mono text-emerald-400/80 bg-slate-900/80 px-1.5 py-0.5 rounded">
          {blip.label}
        </span>
      </div>
    </motion.div>
  );
}
