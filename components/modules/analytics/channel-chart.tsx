"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from "recharts";

interface DataPoint {
  channel: string;
  orders: number;
  revenue: number;
}

const COLORS = ["#7F6440", "#2B4A6B", "#C9A96E", "#4a7fa5", "#a0845c"];

export function ChannelChart({ data }: { data: DataPoint[] }) {
  const fmt = (v: number) => `PKR ${(v / 100).toLocaleString("en-PK", { maximumFractionDigits: 0 })}`;

  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0ece6" vertical={false} />
          <XAxis dataKey="channel" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis tickFormatter={(v) => `${(v / 100000).toFixed(0)}k`} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={45} />
          <Tooltip
            formatter={(v, name) => [name === "revenue" ? fmt(Number(v)) : v, name === "revenue" ? "Revenue" : "Orders"]}
            contentStyle={{ fontSize: 12, borderRadius: 8 }}
          />
          <Bar dataKey="revenue" name="revenue" radius={[4, 4, 0, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
