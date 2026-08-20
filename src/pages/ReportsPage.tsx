import { useMemo } from "react";
import { StatusBadge, SeverityBadge, TradeChip } from "../components/Badges";
import { snagCode, sortDefects, visibleDefects } from "../lib/defects";
import { formatDate } from "../lib/format";
import {
  useActiveProject,
  useAppStore,
  useCurrentUser,
} from "../store/useAppStore";

export function ReportsPage() {
  const user = useCurrentUser()!;
  const project = useActiveProject();
  const people = useAppStore((s) => s.people);
  const all = useAppStore((s) => s.defects);
  const rows = useMemo(
    () =>
      sortDefects(
        visibleDefects(
          all.filter((d) => d.projectId === project?.id),
          user,
        ),
      ),
    [all, project, user],
  );
  const open = rows.filter((d) => d.status !== "closed");

  return (
    <div className="space-y-4">
      <div className="no-print flex items-end justify-between">
        <div>
          <h2 className="font-display text-2xl">Punch list</h2>
          <p className="text-sm text-stone-500">
            {open.length} open items · print or save as PDF from the browser
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-paper"
        >
          Print / PDF
        </button>
      </div>

      <div className="rounded-xl border border-rule bg-white p-6 print:border-0">
        <header className="border-b border-rule pb-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-stone-500">
            SiteLedger punch list
          </p>
          <h3 className="font-display text-3xl">{project?.name}</h3>
          <p className="text-sm text-stone-500">
            {project?.code} · {project?.client} · {project?.address}
          </p>
          <p className="mt-2 text-sm">
            Prepared by {user.name} · {formatDate(new Date().toISOString())}
          </p>
        </header>
        <table className="mt-4 w-full text-left text-sm">
          <thead>
            <tr className="border-b border-rule font-mono text-[10px] uppercase tracking-widest text-stone-400">
              <th className="py-2">Ref</th>
              <th>Snag</th>
              <th>Trade</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Owner</th>
              <th>Due</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((defect) => {
              const owner = people.find((p) => p.id === defect.assigneeId);
              return (
                <tr key={defect.id} className="border-b border-rule/70 align-top">
                  <td className="py-3 font-mono text-xs">{snagCode(defect.snagNumber)}</td>
                  <td className="py-3 pr-3">
                    <p className="font-medium">{defect.title}</p>
                    <p className="text-xs text-stone-500">
                      {defect.unit} · {defect.locationNote}
                    </p>
                  </td>
                  <td className="py-3">
                    <TradeChip trade={defect.trade} />
                  </td>
                  <td className="py-3">
                    <SeverityBadge severity={defect.severity} />
                  </td>
                  <td className="py-3">
                    <StatusBadge status={defect.status} />
                  </td>
                  <td className="py-3 text-xs">{owner?.name ?? "—"}</td>
                  <td className="py-3 text-xs">{formatDate(defect.dueDate)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
