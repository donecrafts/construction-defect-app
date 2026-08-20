import { Link, useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, CheckCircle2, ClipboardCheck, Timer } from "lucide-react";
import { FloorPlan } from "../components/FloorPlan";
import { DefectCard } from "../components/DefectCard";
import { computeStats, sortDefects, visibleDefects } from "../lib/defects";
import { tradeLabel } from "../lib/format";
import {
  useActiveProject,
  useAppStore,
  useCurrentUser,
} from "../store/useAppStore";

export function DashboardPage() {
  const user = useCurrentUser()!;
  const project = useActiveProject();
  const people = useAppStore((s) => s.people);
  const all = useAppStore((s) => s.defects);
  const defects = visibleDefects(
    all.filter((d) => d.projectId === project?.id),
    user,
  );
  const stats = computeStats(defects);
  const navigate = useNavigate();
  const urgent = sortDefects(defects).slice(0, 4);
  const floor = project?.floors.find((f) => f.level === 12) ?? project?.floors[0];
  const chart = stats.byTrade
    .filter((t) => t.open + t.closed > 0)
    .map((t) => ({
      name: tradeLabel(t.trade),
      Open: t.open,
      Closed: t.closed,
    }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Open snags"
          value={stats.openCount}
          hint="Still live on this job"
          icon={ClipboardCheck}
        />
        <Stat
          label="Overdue"
          value={stats.overdueCount}
          hint="Past due and not closed"
          icon={AlertTriangle}
          tone={stats.overdueCount ? "danger" : "ok"}
        />
        <Stat
          label="Ready for QA"
          value={stats.readyCount}
          hint="Waiting on inspection"
          icon={Timer}
        />
        <Stat
          label="Closed this week"
          value={stats.closedThisWeek}
          hint="Signed off in the last 7 days"
          icon={CheckCircle2}
          tone="ok"
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-xl border border-rule bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl">Open load by trade</h2>
            <Link to="/app/defects" className="text-sm text-safety hover:underline">
              View register
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} barGap={4}>
                <CartesianGrid stroke="#e7dfcf" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#57534e" }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#57534e" }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #d6cbb6",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="Open" fill="#c2410c" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Closed" fill="#1c1917" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        {floor && (
          <FloorPlan
            floor={floor}
            defects={defects}
            onSelect={(id) => navigate(`/app/defects/${id}`)}
          />
        )}
      </div>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="font-display text-xl">Needs attention</h2>
          <p className="text-sm text-stone-500">
            Sorted by severity, then recency
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {urgent.map((defect) => (
            <DefectCard key={defect.id} defect={defect} people={people} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  hint: string;
  icon: typeof ClipboardCheck;
  tone?: "danger" | "ok";
}) {
  return (
    <div className="rounded-xl border border-rule bg-white p-4">
      <div className="flex items-start justify-between">
        <p className="font-mono text-[11px] uppercase tracking-widest text-stone-500">
          {label}
        </p>
        <Icon
          size={16}
          className={
            tone === "danger"
              ? "text-red-700"
              : tone === "ok"
                ? "text-emerald-700"
                : "text-stone-400"
          }
        />
      </div>
      <p className="mt-3 font-display text-4xl">{value}</p>
      <p className="mt-1 text-sm text-stone-500">{hint}</p>
    </div>
  );
}
