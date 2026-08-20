import type { Defect, Floor } from "../types";
import { cn } from "../lib/format";
import { snagCode } from "../lib/defects";

const severityFill: Record<string, string> = {
  critical: "#b91c1c",
  major: "#ea580c",
  minor: "#d97706",
  observation: "#0369a1",
};

interface FloorPlanProps {
  floor: Floor;
  defects: Defect[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  onPlace?: (x: number, y: number) => void;
  interactive?: boolean;
}

export function FloorPlan({
  floor,
  defects,
  selectedId,
  onSelect,
  onPlace,
  interactive,
}: FloorPlanProps) {
  const pins = defects.filter((d) => d.floorId === floor.id && d.pin);

  return (
    <div className="overflow-hidden rounded-xl border border-rule bg-paper-2">
      <div className="flex items-center justify-between border-b border-rule px-4 py-2">
        <p className="font-mono text-[11px] uppercase tracking-widest text-stone-500">
          Floor plate · {floor.name}
        </p>
        <p className="text-xs text-stone-500">
          {pins.length} pinned · units {floor.units.join(", ")}
        </p>
      </div>
      <svg
        viewBox="0 0 100 72"
        className={cn("w-full", interactive && "cursor-crosshair")}
        role="img"
        aria-label={`Floor plan for ${floor.name}`}
        onClick={(event) => {
          if (!onPlace) return;
          const rect = event.currentTarget.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width) * 100;
          const y = ((event.clientY - rect.top) / rect.height) * 100;
          onPlace(Math.round(x * 10) / 10, Math.round(y * 10) / 10);
        }}
      >
        <rect width="100" height="72" fill="#efe8d6" />
        <g stroke="#1c1917" strokeWidth="0.6" fill="#f7f1e3">
          <rect x="4" y="6" width="28" height="28" />
          <rect x="36" y="6" width="28" height="28" />
          <rect x="68" y="6" width="28" height="28" />
          <rect x="4" y="40" width="28" height="26" />
          <rect x="36" y="40" width="28" height="26" />
          <rect x="68" y="40" width="28" height="26" />
        </g>
        <rect x="32" y="30" width="36" height="12" fill="#e4d9c0" stroke="#1c1917" strokeWidth="0.5" />
        <text x="50" y="37.5" textAnchor="middle" fontSize="3.2" fill="#57534e" fontFamily="IBM Plex Mono">
          CORRIDOR
        </text>
        <text x="18" y="21" textAnchor="middle" fontSize="3" fill="#78716c">
          {floor.units[0] ?? "A"}
        </text>
        <text x="50" y="21" textAnchor="middle" fontSize="3" fill="#78716c">
          {floor.units[1] ?? "B"}
        </text>
        <text x="82" y="21" textAnchor="middle" fontSize="3" fill="#78716c">
          {floor.units[2] ?? "C"}
        </text>
        <text x="18" y="54" textAnchor="middle" fontSize="3" fill="#78716c">
          {floor.units[3] ?? "D"}
        </text>
        <text x="50" y="54" textAnchor="middle" fontSize="3" fill="#78716c">
          Core
        </text>
        <text x="82" y="54" textAnchor="middle" fontSize="3" fill="#78716c">
          Stair
        </text>
        {pins.map((defect) => (
          <g
            key={defect.id}
            transform={`translate(${defect.pin!.x} ${defect.pin!.y})`}
            className={onSelect ? "cursor-pointer" : undefined}
            onClick={(e) => {
              e.stopPropagation();
              onSelect?.(defect.id);
            }}
          >
            <circle
              r={selectedId === defect.id ? 3.4 : 2.6}
              fill={severityFill[defect.severity]}
              stroke="#1c1917"
              strokeWidth="0.4"
            />
            <title>
              {snagCode(defect.snagNumber)} · {defect.title}
            </title>
          </g>
        ))}
      </svg>
    </div>
  );
}
