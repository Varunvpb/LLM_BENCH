"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useUIStore } from "@/store/uiStore";
import { useAuthStore } from "@/store/authStore";
import { isMockMode } from "@/lib/config";
import { Moon, Sun, Bell, Key, User, Info } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const { theme, notifications, setTheme, setNotifications } = useUIStore();
  const { user } = useAuthStore();

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-white/50 mt-1">Configure your application preferences</p>
      </div>

      <div className="glass rounded-2xl p-6 space-y-6">
        <h2 className="font-semibold text-white flex items-center gap-2">
          {theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          Appearance
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white">Dark Mode</p>
            <p className="text-xs text-white/40">Toggle between dark and light theme</p>
          </div>
          <Switch
            checked={theme === "dark"}
            onCheckedChange={(checked) => {
              setTheme(checked ? "dark" : "light");
              toast.success(`Switched to ${checked ? "dark" : "light"} mode`);
            }}
          />
        </div>
      </div>

      <div className="glass rounded-2xl p-6 space-y-6">
        <h2 className="font-semibold text-white flex items-center gap-2">
          <Bell className="h-4 w-4" /> Notifications
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white">Push Notifications</p>
            <p className="text-xs text-white/40">Receive alerts for experiment completion</p>
          </div>
          <Switch
            checked={notifications}
            onCheckedChange={(checked) => {
              setNotifications(checked);
              toast.success(`Notifications ${checked ? "enabled" : "disabled"}`);
            }}
          />
        </div>
      </div>

      <div className="glass rounded-2xl p-6 space-y-6">
        <h2 className="font-semibold text-white flex items-center gap-2">
          <User className="h-4 w-4" /> Account
        </h2>
        <div className="space-y-4">
          <div>
            <Label>Email</Label>
            <Input value={user?.email ?? ""} disabled className="mt-1.5 opacity-60" />
          </div>
          <Button variant="outline" onClick={() => toast.info("Password change coming in a future update")}>
            Change Password
          </Button>
        </div>
      </div>

      <div className="glass rounded-2xl p-6 space-y-6">
        <h2 className="font-semibold text-white flex items-center gap-2">
          <Key className="h-4 w-4" /> API Keys
        </h2>
        <p className="text-sm text-white/50">Manage API keys for external model providers (placeholder).</p>
        <div className="space-y-3">
          <div>
            <Label>OpenAI API Key</Label>
            <Input type="password" placeholder="sk-..." disabled className="mt-1.5 opacity-60" />
          </div>
          <div>
            <Label>Google AI API Key</Label>
            <Input type="password" placeholder="AI..." disabled className="mt-1.5 opacity-60" />
          </div>
          <Button variant="outline" disabled onClick={() => toast.info("API key management coming in Phase 2")}>
            Save API Keys
          </Button>
        </div>
      </div>

      <div className="glass rounded-2xl p-6">
        <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
          <Info className="h-4 w-4" /> System Info
        </h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-white/50">Mode</span>
            <span className="text-white">{isMockMode() ? "Mock (Phase 1A)" : "Live Evaluation (Phase 2)"}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-white/50">Version</span>
            <span className="text-white">3.0.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
