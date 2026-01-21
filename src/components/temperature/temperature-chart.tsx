"use client";

import { Skeleton } from "@/components/ui/skeleton";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as ReTooltip,
  CartesianGrid,
} from "recharts";

export type TempPoint = { ts: number; value: number };

export default function TemperatureChart({
  points,
  loading,
}: {
  points: TempPoint[];
  loading: boolean;
}) {
  if (loading) {
    return <Skeleton className="h-64 w-full rounded-2xl" />;
  }

  if (!points?.length) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border text-sm text-muted-foreground">
        Sem dados nesse período.
      </div>
    );
  }

  const data = points.map((p) => ({
    ts: p.ts,
    value: p.value,
    label: new Date(p.ts).toLocaleString(),
  }));

  return (
    <div className="h-64 w-full rounded-2xl border p-2">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="ts"
            type="number"
            domain={["dataMin", "dataMax"]}
            tickFormatter={(v) => {
              const d = new Date(v);
              return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
            }}
            tick={{ fontSize: 12 }}
          />
          <YAxis tick={{ fontSize: 12 }} domain={["auto", "auto"]} />
          <ReTooltip
            labelFormatter={(v) => new Date(Number(v)).toLocaleString()}
            formatter={(v) => [`${Number(v).toFixed(2)} °C`, "Temperatura"]}
          />
          <Line
            type="monotone"
            dataKey="value"
            dot={false}
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
