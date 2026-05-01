"use client";

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";

interface DataPoint {
  month: string;
  revenue: number;
  expenses: number;
  profit: number;
}

export function RevenueTrendChart({ data }: { data: DataPoint[] }) {
  const fmt = (v: number) => `PKR ${(v / 100).toLocaleString("en-PK", { maximumFractionDigits: 0 })}`;

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#7F6440" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#7F6440" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="exp" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="prof" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2B4A6B" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#2B4A6B" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0ece6" />
          <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis tickFormatter={(v) => `${(v / 100000).toFixed(0)}k`} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={45} />
          <Tooltip formatter={(v) => fmt(Number(v))} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#7F6440" strokeWidth={2} fill="url(#rev)" dot={false} />
          <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" strokeWidth={1.5} fill="url(#exp)" dot={false} />
          <Area type="monotone" dataKey="profit" name="Profit" stroke="#2B4A6B" strokeWidth={2} fill="url(#prof)" dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
