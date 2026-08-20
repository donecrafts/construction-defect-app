import { useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { DefectCard } from "../components/DefectCard";
import {
  emptyFilters,
  filterDefects,
  sortDefects,
  STATUSES,
  SEVERITIES,
  TRADES,
  visibleDefects,
} from "../lib/defects";
import { statusLabel, severityLabel, tradeLabel } from "../lib/format";
import {
  useActiveProject,
  useAppStore,
  useCurrentUser,
} from "../store/useAppStore";
import type { DefectFilters } from "../types";

export function DefectsPage() {
  const user = useCurrentUser()!;
  const project = useActiveProject();
  const people = useAppStore((s) => s.people);
  const all = useAppStore((s) => s.defects);
  const [filters, setFilters] = useState<DefectFilters>(emptyFilters);

  const scoped = visibleDefects(
    all.filter((d) => d.projectId === project?.id),
    user,
  );
  const rows = useMemo(
    () => sortDefects(filterDefects(scoped, filters)),
    [scoped, filters],
  );

  function toggle<K extends "statuses" | "severities" | "trades">(
    key: K,
    value: DefectFilters[K][number],
  ) {
    setFilters((prev) => {
      const list = prev[key] as Array<typeof value>;
      const next = list.includes(value)
        ? list.filter((v) => v !== value)
        : [...list, value];
      return { ...prev, [key]: next };
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">Snag register</h2>
          <p className="text-sm text-stone-500">
            {rows.length} of {scoped.length} defects
            {user.role === "contractor" ? " visible to your trade" : " on this project"}
          </p>
        </div>
        <Link
          to="/app/defects/new"
          className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-paper hover:bg-stone-800"
        >
          Log a snag
        </Link>
      </div>

      <div className="rounded-xl border border-rule bg-white p-4">
        <input
          value={filters.query}
          onChange={(e) => setFilters((f) => ({ ...f, query: e.target.value }))}
          placeholder="Search SNAG number, unit, trade, or wording…"
          className="w-full rounded-md border border-rule bg-paper px-3 py-2 text-sm"
        />
        <div className="mt-3 flex flex-wrap gap-4 text-sm">
          <FilterGroup label="Status">
            {STATUSES.map((s) => (
              <Chip
                key={s}
                active={filters.statuses.includes(s)}
                onClick={() => toggle("statuses", s)}
              >
                {statusLabel(s)}
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup label="Severity">
            {SEVERITIES.map((s) => (
              <Chip
                key={s}
                active={filters.severities.includes(s)}
                onClick={() => toggle("severities", s)}
              >
                {severityLabel(s)}
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup label="Trade">
            {TRADES.map((s) => (
              <Chip
                key={s}
                active={filters.trades.includes(s)}
                onClick={() => toggle("trades", s)}
              >
                {tradeLabel(s)}
              </Chip>
            ))}
          </FilterGroup>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <select
            className="rounded-md border border-rule bg-paper px-2 py-1.5 text-sm"
            value={filters.assigneeId}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                assigneeId: e.target.value as DefectFilters["assigneeId"],
              }))
            }
          >
            <option value="all">All assignees</option>
            <option value="unassigned">Unassigned</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={filters.overdueOnly}
              onChange={(e) =>
                setFilters((f) => ({ ...f, overdueOnly: e.target.checked }))
              }
            />
            Overdue only
          </label>
          <button
            type="button"
            className="text-sm text-stone-500 hover:text-ink"
            onClick={() => setFilters(emptyFilters)}
          >
            Clear filters
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((defect) => (
          <DefectCard key={defect.id} defect={defect} people={people} />
        ))}
      </div>
      {rows.length === 0 && (
        <p className="rounded-xl border border-dashed border-rule p-8 text-center text-stone-500">
          Nothing matches those filters. Clear them or log a new snag.
        </p>
      )}
    </div>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-stone-400">
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "rounded-full bg-ink px-2.5 py-0.5 text-xs text-paper"
          : "rounded-full bg-paper-2 px-2.5 py-0.5 text-xs text-stone-600 hover:bg-stone-200"
      }
    >
      {children}
    </button>
  );
}
