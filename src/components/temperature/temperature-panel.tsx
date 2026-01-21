"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Thermometer, Wifi, WifiOff, RefreshCcw } from "lucide-react";

import { RANGE_OPTIONS, type RangeKey, getRange } from "@/lib/time-ranges";
import { fetchTemperatures } from "@/lib/api";
import { downsampleTimeSeries } from "@/lib/downsample";
import TemperatureChart, { type TempPoint } from "./temperature-chart";
import { useLiveTemperature } from "./use-live-temperature";

export default function TemperaturePanel({ aquariumId }: { aquariumId: string }) {
  const [rangeKey, setRangeKey] = useState<RangeKey>("1d");
  const [loading, setLoading] = useState(false);
  const [points, setPoints] = useState<TempPoint[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { liveValue, connected, lastTs } = useLiveTemperature(aquariumId);

  const range = useMemo(() => getRange(rangeKey), [rangeKey]);

  async function load(signal?: AbortSignal) {
    setLoading(true);
    setError(null);

    try {
      const raw = await fetchTemperatures(aquariumId, range.start, range.end, signal);
      const sampled = downsampleTimeSeries(raw, 600);
      setPoints(sampled);
    } catch (e: any) {
      if (e?.name === "AbortError") return;
      setError(e?.message ?? "Falha ao carregar dados");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [aquariumId, rangeKey]);

  return (
    <div className="space-y-4">
      <Card className="rounded-2xl">
        <CardHeader className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="flex items-center gap-2">
              <Thermometer className="h-6 w-6" />
              Temperatura (tempo real)
            </CardTitle>

            <Badge variant={connected ? "default" : "secondary"} className="rounded-full">
              <span className="flex items-center gap-1">
                {connected ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
                {connected ? "online" : "offline"}
              </span>
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="flex items-end justify-between gap-3">
          <div>
            <div className="text-4xl font-semibold tracking-tight">
              {liveValue == null ? "--" : liveValue.toFixed(2)}{" "}
              <span className="text-xl text-muted-foreground">°C</span>
            </div>

            <div className="mt-1 text-xs text-muted-foreground">
              {lastTs ? `Última atualização: ${new Date(lastTs).toLocaleString()}` : "Sem leituras ainda"}
            </div>
          </div>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="secondary"
                  className="rounded-xl cursor-pointer"
                  onClick={() => load()}
                  disabled={loading}
                >
                  <RefreshCcw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Recarregar histórico</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </CardContent>
      </Card>

      <Card className="rounded-2xl">
        <CardHeader className="space-y-3">
          <div className="flex items-center justify-between">
            <CardTitle>Histórico</CardTitle>
            <div className="text-xs text-muted-foreground">{range.label}</div>
          </div>

          <div className="flex flex-wrap gap-2">
            {RANGE_OPTIONS.map((opt) => (
              <Button
                key={opt.key}
                variant={rangeKey === opt.key ? "default" : "secondary"}
                size="sm"
                className="rounded-full cursor-pointer"
                onClick={() => setRangeKey(opt.key)}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          {error ? (
            <div className="rounded-xl border p-4 text-sm text-destructive">{error}</div>
          ) : (
            <TemperatureChart points={points} loading={loading} />
          )}

          <div className="mt-3 text-xs text-muted-foreground">
            * O gráfico aplica downsampling para manter performance.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
