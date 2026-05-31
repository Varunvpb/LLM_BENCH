"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { DemoAccountsCard } from "@/components/auth/demo-accounts-card";
import { LoadingSpinner } from "@/components/ui/loading";
import * as authService from "@/services/authService";
import { useAuthStore } from "@/store/authStore";
import { APP_NAME } from "@/lib/config";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const { setUser, setRememberMe } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");

  async function handleLogin(e?: React.FormEvent) {
    e?.preventDefault();
    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }
    setLoading(true);
    const { data, error } = await authService.login({ email, password });
    setLoading(false);
    if (error) {
      toast.error(error);
      return;
    }
    if (data) {
      setRememberMe(remember);
      setUser(data);
      toast.success(`Welcome back, ${data.name}!`);
      router.push("/dashboard");
    }
  }

  async function handleGuestLogin() {
    setLoading(true);
    const { data, error } = await authService.guestLogin();
    setLoading(false);
    if (error) {
      toast.error(error);
      return;
    }
    if (data) {
      setUser(data);
      toast.success("Welcome, Guest!");
      router.push("/dashboard");
    }
  }

  async function handleForgotPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!forgotEmail) {
      toast.error("Please enter your email");
      return;
    }
    setLoading(true);
    const { error } = await authService.resetPassword(forgotEmail);
    setLoading(false);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success("Password reset link sent to your email");
    setShowForgot(false);
  }

  function handleAutofill(demoEmail: string, demoPassword: string) {
    setEmail(demoEmail);
    setPassword(demoPassword);
  }

  return (
    <div className="min-h-screen bg-background flex">
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-12 border-r border-white/[0.04]">
        <div className="max-w-md">
          <div className="flex items-center gap-3 mb-10">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
              <span className="font-display text-lg text-primary">L</span>
            </div>
            <span className="text-xl font-medium text-white/90">{APP_NAME}</span>
          </div>
          <h1 className="font-display text-4xl text-white/95 mb-4">Welcome back</h1>
          <p className="text-white/45 mb-8 leading-relaxed">Sign in to access your experiments, datasets, and evaluation results.</p>
          <DemoAccountsCard
            onQuickLogin={(e, p) => { setEmail(e); setPassword(p); handleLogin(); }}
            onAutofill={handleAutofill}
            loading={loading}
          />
        </div>
      </div>

      <div className="flex w-full lg:w-1/2 items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-white mb-8 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>

          {showForgot ? (
            <div className="glass rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-2">Reset Password</h2>
              <p className="text-sm text-white/50 mb-6">Enter your email and we&apos;ll send you a reset link.</p>
              <form onSubmit={handleForgotPassword} className="space-y-4">
                <div>
                  <Label htmlFor="forgot-email">Email</Label>
                  <Input id="forgot-email" type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} placeholder="you@example.com" className="mt-1.5" />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? <LoadingSpinner size="sm" /> : "Send Reset Link"}
                </Button>
                <Button type="button" variant="ghost" className="w-full" onClick={() => setShowForgot(false)}>
                  Back to login
                </Button>
              </form>
            </div>
          ) : (
            <div className="glass rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-white mb-2">Sign in</h2>
              <p className="text-sm text-white/50 mb-6">Enter your credentials to continue</p>
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="mt-1.5" />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="mt-1.5" />
                </div>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox checked={remember} onCheckedChange={(c) => setRemember(c === true)} />
                    <span className="text-sm text-white/60">Remember me</span>
                  </label>
                  <button type="button" onClick={() => setShowForgot(true)} className="text-sm text-primary hover:underline">
                    Forgot password?
                  </button>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? <LoadingSpinner size="sm" /> : "Sign In"}
                </Button>
              </form>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10" /></div>
                <div className="relative flex justify-center text-xs"><span className="bg-transparent px-2 text-white/40">or</span></div>
              </div>

              <Button variant="outline" className="w-full" onClick={handleGuestLogin} disabled={loading}>
                Continue as Guest
              </Button>

              <p className="text-center text-sm text-white/50 mt-6">
                Don&apos;t have an account?{" "}
                <Link href="/register" className="text-primary hover:underline">Sign up</Link>
              </p>

              <div className="lg:hidden mt-8">
                <DemoAccountsCard
                  onQuickLogin={(e, p) => { setEmail(e); setPassword(p); handleLogin(); }}
                  onAutofill={handleAutofill}
                  loading={loading}
                  compact
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
