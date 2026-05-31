"use client";

import {
  FlaskConical,
  Database,
  BarChart3,
  FileSearch,
  Wand2,
} from "lucide-react";
import { ScrollReveal } from "./scroll-reveal";

const products = [
  {
    icon: FlaskConical,
    title: "Experiments",
    caption: "Batch evaluations across models",
  },
  {
    icon: Database,
    title: "Datasets",
    caption: "Import, generate, manage",
  },
  {
    icon: BarChart3,
    title: "Evaluations",
    caption: "Accuracy, latency, cost",
  },
  {
    icon: FileSearch,
    title: "RAG Analysis",
    caption: "Faithfulness & retrieval",
  },
  {
    icon: Wand2,
    title: "Prompt Optimization",
    caption: "Refine prompts systematically",
  },
];

export function ProductShowcase() {
  return (
    <section id="product" className="relative py-28 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <ScrollReveal className="mb-16 max-w-xl">
          <p className="text-xs uppercase tracking-[0.2em] text-primary/80 mb-4">Product</p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl text-white/95 leading-tight">
            Built for evaluation at scale
          </h2>
        </ScrollReveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {products.map((item, i) => (
            <ScrollReveal key={item.title} delay={i * 0.06}>
              <div className="group h-full rounded-2xl border border-white/[0.06] bg-white/[0.02] p-6 transition-all duration-300 hover:border-white/10 hover:bg-white/[0.04]">
                <div className="mb-6 aspect-[4/3] rounded-xl border border-white/[0.05] bg-gradient-to-br from-white/[0.04] to-transparent flex items-center justify-center overflow-hidden">
                  <div className="relative w-full h-full p-4">
                    <div className="absolute inset-3 rounded-lg border border-white/[0.06] bg-black/30" />
                    <div className="absolute top-6 left-6 right-6 h-2 rounded bg-white/[0.06]" />
                    <div className="absolute top-10 left-6 w-1/2 h-2 rounded bg-white/[0.04]" />
                    <div className="absolute bottom-6 left-6 right-6 h-12 rounded-lg bg-primary/10 border border-primary/15 flex items-center justify-center">
                      <item.icon className="h-5 w-5 text-primary/70" />
                    </div>
                  </div>
                </div>
                <h3 className="text-base font-medium text-white/90 mb-1">{item.title}</h3>
                <p className="text-sm text-white/40">{item.caption}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
