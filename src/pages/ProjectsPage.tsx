import { Link } from "react-router-dom";
import { computeStats, visibleDefects } from "../lib/defects";
import { formatDate, projectStatusLabel, relativeDay } from "../lib/format";
import { useAppStore, useCurrentUser } from "../store/useAppStore";

export function ProjectsPage() {
  const user = useCurrentUser()!;
  const projects = useAppStore((s) => s.projects);
  const defects = useAppStore((s) => s.defects);
  const setActiveProject = useAppStore((s) => s.setActiveProject);

  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl">Projects</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        {projects.map((project) => {
          const stats = computeStats(
            visibleDefects(
              defects.filter((d) => d.projectId === project.id),
              user,
            ),
          );
          return (
            <article
              key={project.id}
              className="rounded-xl border border-rule bg-white p-5"
            >
              <p className="font-mono text-[11px] uppercase tracking-widest text-stone-500">
                {project.code} · {projectStatusLabel(project.status)}
              </p>
              <h3 className="mt-1 font-display text-2xl">{project.name}</h3>
              <p className="mt-1 text-sm text-stone-500">
                {project.client} · {project.address}
              </p>
              <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <dt className="text-stone-400">Open</dt>
                  <dd className="font-display text-2xl">{stats.openCount}</dd>
                </div>
                <div>
                  <dt className="text-stone-400">Overdue</dt>
                  <dd className="font-display text-2xl">{stats.overdueCount}</dd>
                </div>
                <div>
                  <dt className="text-stone-400">Handover</dt>
                  <dd className="text-sm">
                    {formatDate(project.targetHandover)}
                    <span className="block text-stone-400">
                      {relativeDay(project.targetHandover)}
                    </span>
                  </dd>
                </div>
              </dl>
              <Link
                to="/app"
                onClick={() => setActiveProject(project.id)}
                className="mt-4 inline-block text-sm font-medium text-safety hover:underline"
              >
                Open this job
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
