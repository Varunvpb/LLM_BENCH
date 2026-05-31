"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DemoAccountsCard } from "@/components/auth/demo-accounts-card";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { HeroDashboardPreview } from "@/components/landing/hero-dashboard-preview";
import { ProductShowcase } from "@/components/landing/product-showcase";
import { WorkflowSection } from "@/components/landing/workflow-section";
import { PlatformOverview } from "@/components/landing/platform-overview";
import { DashboardPreviewSection } from "@/components/landing/dashboard-preview-section";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import { APP_NAME } from "@/lib/config";
import * as authService from "@/services/authService";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";

export default function LandingPage() {
  const router = useRouter();
  const { setUser } = useAuthStore();

  async function handleQuickLogin(email: string, password: string) {
    toast.loading("Signing in...");
    const { data, error } = await authService.login({ email, password });
    toast.dismiss();
    if (error) {
      toast.error(error);
      return;
    }
    if (data) {
      setUser(data);
      toast.success(`Welcome back, ${data.name}!`);
      router.push("/dashboard");
    }
  }

  return (
    <div className="relative z-10 min-h-screen bg-background">
      <LandingNavbar />

      {/* Hero */}
      <section className="relative pt-28 pb-20 lg:pt-36 lg:pb-32 hero-gradient overflow-hidden">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="text-xs uppercase tracking-[0.25em] text-primary/80 mb-6"
              >
                AI Evaluation Platform
              </motion.p>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.05 }}
                className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-[3.5rem] text-white/95 leading-[1.08] tracking-tight mb-6"
              >
                Measure What Matters
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-lg text-white/45 max-w-md mb-10 leading-relaxed"
              >
                Benchmark AI systems with precision. Compare models, track costs, and ship with confidence.
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="flex flex-col sm:flex-row items-start gap-3"
              >
                <Link href="/register">
                  <Button size="lg" className="rounded-lg px-7">
                    Get Started
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="outline" size="lg" className="rounded-lg px-7 border-white/10">
                    View Demo
                  </Button>
                </Link>
              </motion.div>
            </div>

            <HeroDashboardPreview />
          </div>
        </div>
      </section>

      <ProductShowcase />
      <WorkflowSection />
      <PlatformOverview />
      <DashboardPreviewSection />

      {/* Demo access */}
      <section id="demo" className="py-24 lg:py-32 border-t border-white/[0.04]">
        <div className="mx-auto max-w-xl px-6 lg:px-8">
          <ScrollReveal className="text-center mb-10">
            <p className="text-xs uppercase tracking-[0.2em] text-primary/80 mb-4">Try it</p>
            <h2 className="font-display text-2xl sm:text-3xl text-white/95">
              Explore with demo accounts
            </h2>
          </ScrollReveal>
          <ScrollReveal delay={0.1}>
            <DemoAccountsCard onQuickLogin={handleQuickLogin} />
          </ScrollReveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.04] py-8">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm text-white/40">{APP_NAME}</span>
          <p className="text-xs text-white/30">© 2026 {APP_NAME}</p>
        </div>
      </footer>
    </div>
  );
}
