"use client";

import { motion } from "framer-motion";
import { formatCurrency } from "@/lib/utils";

const metrics = [
  { label: "Accuracy", value: "94.2%", trend: "+2.1%" },
  { label: "Latency", value: "842ms", trend: "-12%" },
  { label: "Cost", value: formatCurrency(0.032), trend: "-8%" },
  { label: "Faithfulness", value: "91%", trend: "+4%" },
];

const barHeights = [72, 58, 85, 64, 91, 78, 88];

export function HeroDashboardPreview() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full"
    >
      <div className="absolute -inset-4 rounded-3xl bg-gradient-to-b from-primary/5 to-transparent blur-2xl" />
      <div className="relative glass-strong rounded-2xl overflow-hidden shadow-2xl shadow-black/40">
        {/* Window chrome */}
        <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-3 bg-white/[0.02]">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
          </div>
          <div className="flex-1 flex justify-center">
            <span className="text-[10px] text-white/30 tracking-wider uppercase">Evaluation Dashboard</span>
          </div>
        </div>

        <div className="flex min-h-[340px]">
          {/* Sidebar mock */}
          <div className="hidden sm:flex w-14 flex-col gap-2 border-r border-white/[0.06] p-3 bg-black/20">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className={`h-8 rounded-lg ${i === 0 ? "bg-primary/15 border border-primary/20" : "bg-white/[0.03]"}`}
              />
            ))}
          </div>

          <div className="flex-1 p-4 sm:p-5 space-y-4">
            {/* Metric cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
              {metrics.map((m, i) => (
                <motion.div
                  key={m.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.08 }}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3"
                >
                  <p className="text-[10px] text-white/40 uppercase tracking-wider mb-1">{m.label}</p>
                  <p className="text-sm sm:text-base font-semibold text-white/90">{m.value}</p>
                  <p className="text-[10px] text-emerald-400/80 mt-0.5">{m.trend}</p>
                </motion.div>
              ))}
            </div>

            {/* Chart mock */}
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs text-white/50">Model comparison</p>
                <span className="text-[10px] text-primary/80 px-2 py-0.5 rounded-full border border-primary/20 bg-primary/5">
                  Live
                </span>
              </div>
              <div className="flex items-end justify-between gap-2 h-28 px-1">
                {barHeights.map((h, i) => (
                  <motion.div
                    key={i}
                    className="flex-1 rounded-t-sm bg-gradient-to-t from-primary/30 to-primary/60"
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ delay: 0.6 + i * 0.06, duration: 0.5, ease: "easeOut" }}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-2">
                {["GPT-4o", "Gemini", "GPT-4", "Mini", "Pro", "Flash", "Ultra"].map((l) => (
                  <span key={l} className="text-[8px] sm:text-[9px] text-white/25 truncate flex-1 text-center">
                    {l}
                  </span>
                ))}
              </div>
            </div>

            {/* Table mock */}
            <div className="rounded-xl border border-white/[0.06] overflow-hidden">
              <div className="grid grid-cols-4 gap-2 px-3 py-2 bg-white/[0.02] text-[10px] text-white/35 uppercase tracking-wider">
                <span>Model</span>
                <span>Score</span>
                <span>Latency</span>
                <span>Status</span>
              </div>
              {[
                { model: "GPT-4o", score: "94%", lat: "820ms", ok: true },
                { model: "Gemini 2.0", score: "91%", lat: "640ms", ok: true },
                { model: "GPT-4o mini", score: "87%", lat: "410ms", ok: true },
              ].map((row, i) => (
                <motion.div
                  key={row.model}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + i * 0.1 }}
                  className="grid grid-cols-4 gap-2 px-3 py-2.5 border-t border-white/[0.04] text-xs"
                >
                  <span className="text-white/70 truncate">{row.model}</span>
                  <span className="text-primary/90">{row.score}</span>
                  <span className="text-white/45">{row.lat}</span>
                  <span className="text-emerald-400/70">Complete</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
