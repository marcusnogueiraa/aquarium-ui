import type { TempPoint } from "@/components/temperature/temperature-chart";

/**
 * Downsample por "time bucketing":
 * - divide o intervalo em maxPoints buckets
 * - em cada bucket retorna a média
 * - mantém o primeiro e último ponto quando possível
 */
export function downsampleTimeSeries(points: TempPoint[], maxPoints: number): TempPoint[] {
  if (!points || points.length <= maxPoints) return points;
  if (maxPoints < 3) return points.slice(0, maxPoints);

  const first = points[0];
  const last = points[points.length - 1];

  const minTs = first.ts;
  const maxTs = last.ts;
  const span = Math.max(1, maxTs - minTs);

  const buckets = maxPoints - 2; // reserva 2 para first/last
  const bucketSize = span / buckets;

  const sums = new Array(buckets).fill(0);
  const counts = new Array(buckets).fill(0);
  const tss = new Array(buckets).fill(0);

  for (const p of points) {
    if (p.ts === minTs || p.ts === maxTs) continue;

    let idx = Math.floor((p.ts - minTs) / bucketSize);
    if (idx < 0) idx = 0;
    if (idx >= buckets) idx = buckets - 1;

    sums[idx] += p.value;
    counts[idx] += 1;
    tss[idx] += p.ts;
  }

  const sampled: TempPoint[] = [first];

  for (let i = 0; i < buckets; i++) {
    if (counts[i] === 0) continue;
    sampled.push({
      ts: Math.round(tss[i] / counts[i]),
      value: sums[i] / counts[i],
    });
  }

  sampled.push(last);

  // ordena e remove duplicados de ts
  sampled.sort((a, b) => a.ts - b.ts);
  const dedup: TempPoint[] = [];
  for (const p of sampled) {
    if (!dedup.length || dedup[dedup.length - 1].ts !== p.ts) dedup.push(p);
  }

  // garante limite (caso buckets vazios + etc. não, mas por segurança)
  if (dedup.length > maxPoints) {
    return dedup.filter((_, i) => i % Math.ceil(dedup.length / maxPoints) === 0).slice(0, maxPoints);
  }

  return dedup;
}
