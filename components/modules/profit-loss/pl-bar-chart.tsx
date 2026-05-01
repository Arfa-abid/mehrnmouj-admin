"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, ReferenceLine,
} from "recharts";

interface DataPoint {
  month: string;
  revenue: number;
  cogs: number;
  expenses: number;
  netProfit: number;
}

export function PLBarChart({ data }: { data: DataPoint[] }) {
  const fmt = (v: number) =>
    `PKR ${(v / 100).toLocaleString("en-PK", { maximumFractionDigits: 0 })}`;

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barGap={2}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0ece6" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis
            tickFormatter={(v) => `${(v / 100000).toFixed(0)}k`}
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={45}
          />
          <Tooltip formatter={(v) => fmt(Number(v))} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <ReferenceLine y={0} stroke="#e2e8f0" />
          <Bar dataKey="revenue"   name="Revenue"      fill="#7F6440" radius={[3, 3, 0, 0]} />
          <Bar dataKey="cogs"      name="COGS"         fill="#C9A96E" radius={[3, 3, 0, 0]} />
          <Bar dataKey="expenses"  name="Expenses"     fill="#ef4444" opacity={0.7} radius={[3, 3, 0, 0]} />
          <Bar dataKey="netProfit" name="Net Profit"   fill="#2B4A6B" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
