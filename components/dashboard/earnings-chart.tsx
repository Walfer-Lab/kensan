"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { formatINR } from "@/lib/format";

export interface ChartBucket {
  label: string;
  taskRewards: number;
  referrals: number;
}

export function EarningsChart({ data }: { data: ChartBucket[] }) {
  if (data.length === 0) {
    return (
      <div className="h-56 flex items-center justify-center text-[var(--text-sm)] text-muted border border-dashed border-rule rounded-[var(--radius-input)]">
        Approved task rewards and referral commissions will appear here.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(87% 0.009 55)" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: "oklch(47% 0.013 45)" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "oklch(47% 0.013 45)" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `₹${v}`}
          />
          <Tooltip
            formatter={(value) => formatINR(Number(value ?? 0))}
            contentStyle={{
              backgroundColor: "oklch(98.8% 0.0045 80)",
              borderColor: "oklch(87% 0.009 55)",
              borderRadius: "8px",
              fontSize: "13px",
            }}
          />
          <Bar dataKey="taskRewards" name="Task rewards" fill="oklch(22% 0.011 40)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="referrals" name="Referral commission" fill="oklch(55.5% 0.15 33)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
