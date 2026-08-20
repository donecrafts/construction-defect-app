import { Link } from "react-router-dom";
import type { Defect, Person } from "../types";
import { isOverdue, snagCode } from "../lib/defects";
import { formatDate, relativeDay } from "../lib/format";
import { SeverityBadge, StatusBadge, TradeChip } from "./Badges";

export function DefectCard({
  defect,
  people,
}: {
  defect: Defect;
  people: Person[];
}) {
  const assignee = people.find((p) => p.id === defect.assigneeId);
  const overdue = isOverdue(defect);

  return (
    <Link
      to={`/app/defects/${defect.id}`}
      className="group block rounded-xl border border-rule bg-white p-4 shadow-[0_1px_0_rgba(28,25,23,0.04)] transition hover:-translate-y-0.5 hover:border-stone-400"
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[11px] tracking-wider text-stone-500">
          {snagCode(defect.snagNumber)}
          <span className="mx-2 text-rule">/</span>
          {defect.unit}
        </p>
        <SeverityBadge severity={defect.severity} />
      </div>
      <h3 className="mt-2 font-medium leading-snug text-ink group-hover:text-safety">
        {defect.title}
      </h3>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <StatusBadge status={defect.status} />
        <TradeChip trade={defect.trade} />
        {overdue && (
          <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-800">
            Overdue
          </span>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-stone-500">
        <span>{assignee ? assignee.name : "Unassigned"}</span>
        <span>
          Due {defect.dueDate ? `${formatDate(defect.dueDate)} · ${relativeDay(defect.dueDate)}` : "—"}
        </span>
      </div>
    </Link>
  );
}
