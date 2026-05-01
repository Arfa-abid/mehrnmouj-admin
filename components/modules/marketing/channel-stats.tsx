"use client";

import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, Tooltip,
} from "recharts";

interface DataPoint {
  channel: string;
  orders: number;
  revenue: number;
}

export function ChannelRadar({ data }: { data: DataPoint[] }) {
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis dataKey="channel" tick={{ fontSize: 11 }} />
          <Radar name="Orders" dataKey="orders" stroke="#7F6440" fill="#7F6440" fillOpacity={0.25} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
