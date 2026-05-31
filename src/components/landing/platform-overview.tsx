"use client";

import {
  Cpu,
  Sparkles,
  FileSearch,
  Wand2,
  Lightbulb,
} from "lucide-react";
import { ScrollReveal } from "./scroll-reveal";

const platforms = [
  {
    icon: Cpu,
    title: "Evaluation Engine",
    points: ["Multi-model runs", "DeepEval metrics", "Token tracking"],
  },
  {
    icon: Sparkles,
    title: "Dataset Generator",
    points: ["AI-generated Q&A", "File import", "Custom benchmarks"],
  },
  {
    icon: FileSearch,
    title: "RAG Evaluation",
    points: ["Document chunking", "Retrieval scoring", "Faithfulness"],
  },
  {
    icon: Wand2,
    title: "Prompt Optimization",
    points: ["Cost reduction", "Accuracy tuning", "Latency targets"],
  },
  {
    icon: Lightbulb,
    title: "Recommendation Engine",
    points: ["Model selection", "Use-case matching", "Leaderboard"],
  },
];

export function PlatformOverview() {
  return (
    <section id="platform" className="py-28 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <ScrollReveal className="mb-16 max-w-xl">
          <p className="text-xs uppercase tracking-[0.2em] text-primary/80 mb-4">Platform</p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white/95 leading-tight">
            Every layer of evaluation
          </h2>
        </ScrollReveal>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {platforms.map((item, i) => (
            <ScrollReveal key={item.title} delay={i * 0.05}>
              <div className="h-full rounded-2xl border border-white/[0.06] bg-white/[0.015] p-6 lg:p-8 transition-colors hover:border-white/10">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] mb-5">
                  <item.icon className="h-5 w-5 text-primary/80" />
                </div>
                <h3 className="text-lg font-medium text-white/90 mb-4">{item.title}</h3>
                <ul className="space-y-2">
                  {item.points.map((p) => (
                    <li key={p} className="flex items-center gap-2 text-sm text-white/45">
                      <span className="h-1 w-1 rounded-full bg-primary/60 shrink-0" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
