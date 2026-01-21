export type RangeKey = "1d" | "3d" | "7d" | "30d";

export const RANGE_OPTIONS: { key: RangeKey; label: string }[] = [
  { key: "1d", label: "Último dia" },
  { key: "3d", label: "3 dias" },
  { key: "7d", label: "7 dias" },
  { key: "30d", label: "1 mês" },
];

export function getRange(key: RangeKey) {
  const end = new Date();
  const start = new Date(end);

  if (key === "1d") start.setDate(end.getDate() - 1);
  if (key === "3d") start.setDate(end.getDate() - 3);
  if (key === "7d") start.setDate(end.getDate() - 7);
  if (key === "30d") start.setDate(end.getDate() - 30);

  const label = RANGE_OPTIONS.find((o) => o.key === key)?.label ?? key;
  return { start, end, label };
}
