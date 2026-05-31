"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { LoadingSpinner } from "@/components/ui/loading";
import { useAuthStore } from "@/store/authStore";
import * as authService from "@/services/authService";
import { formatDate } from "@/lib/utils";
import { User, Mail, Calendar, FlaskConical, Database } from "lucide-react";
import { toast } from "sonner";

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [name, setName] = useState(user?.name ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { data, error } = await authService.updateProfile(user.id, { name });
    setSaving(false);
    if (error) {
      toast.error(error);
      return;
    }
    if (data) {
      setUser(data);
      toast.success("Profile updated");
    }
  }

  if (!user) return null;

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">Profile</h1>
        <p className="text-white/50 mt-1">Manage your account information</p>
      </div>

      <div className="glass rounded-2xl p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl gradient-bg text-2xl font-bold text-white">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">{user.name}</h2>
            <Badge variant="outline">{user.role}</Badge>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-8">
          <div className="flex items-center gap-3 rounded-xl bg-white/3 p-4">
            <Mail className="h-5 w-5 text-primary" />
            <div>
              <p className="text-xs text-white/40">Email</p>
              <p className="text-sm text-white">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-white/3 p-4">
            <Calendar className="h-5 w-5 text-primary" />
            <div>
              <p className="text-xs text-white/40">Join Date</p>
              <p className="text-sm text-white">{formatDate(user.joinDate)}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-white/3 p-4">
            <FlaskConical className="h-5 w-5 text-primary" />
            <div>
              <p className="text-xs text-white/40">Experiments Run</p>
              <p className="text-sm text-white">{user.experimentsRun}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-white/3 p-4">
            <Database className="h-5 w-5 text-primary" />
            <div>
              <p className="text-xs text-white/40">Datasets Created</p>
              <p className="text-sm text-white">{user.datasetsCreated}</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-4 border-t border-white/5 pt-6">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <User className="h-4 w-4" /> Edit Profile
          </h3>
          <div>
            <Label>Display Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1.5" />
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? <LoadingSpinner size="sm" /> : "Save Changes"}
          </Button>
        </form>
      </div>
    </div>
  );
}
