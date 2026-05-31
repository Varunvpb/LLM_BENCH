"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";

import { formatCurrency } from "@/lib/utils";

const chartColors = {
  primary: "#C9A962",
  secondary: "#A89058",
  accent: "#E8D5A3",
  grid: "rgba(255,255,255,0.04)",
  text: "rgba(255,255,255,0.45)",
};

const CostTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-xl p-3 text-sm">
      <p className="text-white/60 mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color }} className="font-medium">
          {entry.name}: {formatCurrency(entry.value)}
        </p>
      ))}
    </div>
  );
};

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-strong rounded-xl p-3 text-sm">
      <p className="text-white/60 mb-1">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} style={{ color: entry.color }} className="font-medium">
          {entry.name}: {typeof entry.value === "number" && entry.value < 1 ? `${(entry.value * 100).toFixed(1)}%` : entry.value}
        </p>
      ))}
    </div>
  );
};

interface AccuracyChartProps {
  data: { name: string; accuracy: number }[];
}

export function AccuracyChart({ data }: AccuracyChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
        <XAxis dataKey="name" tick={{ fill: chartColors.text, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: chartColors.text, fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 1]} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="accuracy" name="Accuracy" fill={chartColors.primary} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

interface LatencyChartProps {
  data: { name: string; latency: number }[];
}

export function LatencyChart({ data }: LatencyChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
        <XAxis dataKey="name" tick={{ fill: chartColors.text, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: chartColors.text, fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}ms`} />
        <Tooltip content={<CustomTooltip />} />
        <Line type="monotone" dataKey="latency" name="Latency (ms)" stroke={chartColors.secondary} strokeWidth={2} dot={{ fill: chartColors.secondary, r: 4 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

interface CostChartProps {
  data: { name: string; cost: number }[];
}

export function CostChart({ data }: CostChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
        <XAxis dataKey="name" tick={{ fill: chartColors.text, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: chartColors.text, fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => formatCurrency(v)} />
        <Tooltip content={<CostTooltip />} />
        <Bar dataKey="cost" name="Cost (INR)" fill={chartColors.accent} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

interface MultiMetricChartProps {
  data: { name: string; accuracy: number; score: number }[];
}

export function MultiMetricChart({ data }: MultiMetricChartProps) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
        <XAxis dataKey="name" tick={{ fill: chartColors.text, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fill: chartColors.text, fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ color: chartColors.text }} />
        <Bar dataKey="accuracy" name="Accuracy" fill={chartColors.primary} radius={[4, 4, 0, 0]} />
        <Bar dataKey="score" name="Score" fill={chartColors.secondary} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
