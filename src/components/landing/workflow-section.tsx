"use client";

import { ArrowRight } from "lucide-react";
import { ScrollReveal } from "./scroll-reveal";

const steps = [
  { label: "Dataset", desc: "Curate or generate" },
  { label: "Model", desc: "Select providers" },
  { label: "Evaluation", desc: "Run experiments" },
  { label: "Insights", desc: "Compare & decide" },
];

export function WorkflowSection() {
  return (
    <section className="py-28 lg:py-36 border-y border-white/[0.04]">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <ScrollReveal className="text-center mb-16">
          <p className="text-xs uppercase tracking-[0.2em] text-primary/80 mb-4">Workflow</p>
          <h2 className="font-display text-3xl sm:text-4xl text-white/95">
            From data to decision
          </h2>
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <div className="relative">
            <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-y-1/2" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4">
              {steps.map((step, i) => (
                <div key={step.label} className="relative flex lg:flex-col items-center lg:text-center gap-4 lg:gap-0">
                  <div className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-primary/25 bg-[#0a0a0a] text-sm font-medium text-primary">
                    {i + 1}
                  </div>
                  <div className="lg:mt-6">
                    <h3 className="text-lg font-medium text-white/90">{step.label}</h3>
                    <p className="text-sm text-white/40 mt-1">{step.desc}</p>
                  </div>
                  {i < steps.length - 1 && (
                    <ArrowRight className="hidden lg:block absolute -right-2 top-5 h-4 w-4 text-white/20 z-20" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
