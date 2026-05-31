import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  className?: string;
}

export function StatCard({ title, value, icon: Icon, trend, className }: StatCardProps) {
  return (
    <div className={cn("glass rounded-2xl p-6 hover:bg-white/[0.04] transition-all duration-200 group", className)}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-white/45 mb-1">{title}</p>
          <p className="text-3xl font-semibold text-white/95 tracking-tight">{value}</p>
          {trend && <p className="text-xs text-emerald-400/80 mt-2">{trend}</p>}
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] group-hover:border-primary/20 transition-all">
          <Icon className="h-5 w-5 text-primary/80" />
        </div>
      </div>
    </div>
  );
}
