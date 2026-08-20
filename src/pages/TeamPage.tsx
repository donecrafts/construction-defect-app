import { Avatar } from "../components/Badges";
import { visibleDefects } from "../lib/defects";
import { roleLabel, tradeLabel } from "../lib/format";
import {
  useActiveProject,
  useAppStore,
  useCurrentUser,
} from "../store/useAppStore";

export function TeamPage() {
  const user = useCurrentUser()!;
  const project = useActiveProject();
  const people = useAppStore((s) => s.people);
  const defects = useAppStore((s) => s.defects).filter(
    (d) => d.projectId === project?.id,
  );

  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl">Trades on this job</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {people.map((person) => {
          const mine = visibleDefects(defects, person).filter(
            (d) => d.assigneeId === person.id && d.status !== "closed",
          );
          return (
            <article
              key={person.id}
              className="flex gap-4 rounded-xl border border-rule bg-white p-4"
            >
              <Avatar initials={person.initials} className="h-12 w-12 text-sm" />
              <div>
                <h3 className="font-medium">
                  {person.name}
                  {person.id === user.id && (
                    <span className="ml-2 text-xs text-amber-700">you</span>
                  )}
                </h3>
                <p className="text-sm text-stone-500">
                  {roleLabel(person.role)}
                  {person.trade ? ` · ${tradeLabel(person.trade)}` : ""} ·{" "}
                  {person.company}
                </p>
                <p className="mt-2 font-mono text-xs text-stone-400">
                  {person.email}
                </p>
                <p className="mt-2 text-sm">
                  {mine.length} open assignment{mine.length === 1 ? "" : "s"}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
