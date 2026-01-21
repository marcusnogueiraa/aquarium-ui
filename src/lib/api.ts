import type { TempPoint } from "@/components/temperature/temperature-chart";

type TemperatureResponse = {
  aquariumId: string;
  value: number;
  timestamp: string; // <- aqui
};

export async function fetchTemperatures(
  aquariumId: string,
  start: Date,
  end: Date,
  signal?: AbortSignal
): Promise<TempPoint[]> {
  const base = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!base) throw new Error("NEXT_PUBLIC_API_BASE_URL não definido");

  const url = new URL(`${base}/api/temperatures/${aquariumId}`);
  url.searchParams.set("start", start.toISOString());
  url.searchParams.set("end", end.toISOString());

  const res = await fetch(url.toString(), { cache: "no-store", signal });
  if (!res.ok) throw new Error(`API erro: ${res.status} ${res.statusText}`);

  const json = (await res.json()) as TemperatureResponse[];

  return json
    .map((p) => ({ ts: Date.parse(p.timestamp), value: p.value })) // <- aqui
    .filter((p) => Number.isFinite(p.ts) && Number.isFinite(p.value))
    .sort((a, b) => a.ts - b.ts);
}
