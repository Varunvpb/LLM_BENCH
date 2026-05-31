"use client";

import { DEMO_ACCOUNTS } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, LogIn } from "lucide-react";

interface DemoAccountsCardProps {
  onQuickLogin: (email: string, password: string) => void;
  onAutofill?: (email: string, password: string) => void;
  loading?: boolean;
  compact?: boolean;
}

export function DemoAccountsCard({
  onQuickLogin,
  onAutofill,
  loading,
  compact,
}: DemoAccountsCardProps) {
  return (
    <Card className="border-white/[0.08]">
      <CardHeader className={compact ? "pb-2" : undefined}>
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <CardTitle className="text-base">Demo Accounts</CardTitle>
        </div>
        {!compact && (
          <p className="text-sm text-white/50">Try the platform instantly with pre-configured accounts</p>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {DEMO_ACCOUNTS.map((account) => (
          <div
            key={account.email}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-white/3 border border-white/5 p-3"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-white truncate">{account.email}</span>
                <Badge variant="outline">{account.role}</Badge>
              </div>
              <p className="text-xs text-white/40">Password: {account.password}</p>
            </div>
            <div className="flex gap-2 shrink-0">
              {onAutofill && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onAutofill(account.email, account.password)}
                  disabled={loading}
                >
                  Autofill
                </Button>
              )}
              <Button
                size="sm"
                onClick={() => onQuickLogin(account.email, account.password)}
                disabled={loading}
              >
                <LogIn className="h-3 w-3" />
                Quick Login
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
