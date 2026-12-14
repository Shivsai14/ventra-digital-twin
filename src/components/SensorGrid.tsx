import { SensorCard } from "@/components/SensorCard";
import type { SensorData } from "@/types/simulation";

export function SensorGrid({
  sensors,
  runKey,
}: {
  sensors: SensorData[];
  runKey: number;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {sensors.map((s, i) => (
        <div
          key={`${runKey}-${s.key}`}
          className="rise-in"
          style={{ animationDelay: `${i * 55}ms` }}
        >
          <SensorCard sensor={s} />
        </div>
      ))}
    </div>
  );
}
