"use client";

import { AccuracyChart, LatencyChart, CostChart } from "@/components/charts/metric-charts";
import { ScrollReveal } from "./scroll-reveal";

const chartData = [
  { name: "GPT-4o", accuracy: 0.94, latency: 820, cost: 0.045, score: 0.91 },
  { name: "Gemini", accuracy: 0.91, latency: 640, cost: 0.032, score: 0.88 },
  { name: "GPT-4", accuracy: 0.89, latency: 980, cost: 0.055, score: 0.85 },
  { name: "Mini", accuracy: 0.87, latency: 410, cost: 0.008, score: 0.82 },
];

const metricLabels = [
  { key: "accuracy", label: "Accuracy" },
  { key: "cost", label: "Cost" },
  { key: "latency", label: "Latency" },
  { key: "faithfulness", label: "Faithfulness" },
  { key: "hallucination", label: "Hallucination" },
];

export function DashboardPreviewSection() {
  return (
    <section className="py-28 lg:py-36 border-t border-white/[0.04] bg-white/[0.01]">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <ScrollReveal className="mb-6 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.2em] text-primary/80 mb-4">Metrics</p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white/95 leading-tight mb-4">
            See performance clearly
          </h2>
          <p className="text-white/45 text-lg">
            Accuracy, cost, latency, faithfulness, and hallucination — unified in one view.
          </p>
        </ScrollReveal>

        <ScrollReveal delay={0.1} className="mb-10">
          <div className="flex flex-wrap gap-2">
            {metricLabels.map((m) => (
              <span
                key={m.key}
                className="rounded-full border border-white/[0.08] bg-white/[0.03] px-4 py-1.5 text-xs text-white/50"
              >
                {m.label}
              </span>
            ))}
          </div>
        </ScrollReveal>

        <div className="grid lg:grid-cols-3 gap-4">
          <ScrollReveal delay={0.05} className="lg:col-span-1">
            <div className="glass rounded-2xl p-6 h-full min-h-[320px]">
              <h3 className="text-sm font-medium text-white/60 mb-4">Accuracy</h3>
              <AccuracyChart data={chartData.map((d) => ({ name: d.name, accuracy: d.accuracy }))} />
            </div>
          </ScrollReveal>
          <ScrollReveal delay={0.1} className="lg:col-span-1">
            <div className="glass rounded-2xl p-6 h-full min-h-[320px]">
              <h3 className="text-sm font-medium text-white/60 mb-4">Latency</h3>
              <LatencyChart data={chartData.map((d) => ({ name: d.name, latency: d.latency }))} />
            </div>
          </ScrollReveal>
          <ScrollReveal delay={0.15} className="lg:col-span-1">
            <div className="glass rounded-2xl p-6 h-full min-h-[320px]">
              <h3 className="text-sm font-medium text-white/60 mb-4">Cost</h3>
              <CostChart data={chartData.map((d) => ({ name: d.name, cost: d.cost }))} />
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
