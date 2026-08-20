import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { FloorPlan } from "../components/FloorPlan";
import { Avatar, SeverityBadge, StatusBadge, TradeChip } from "../components/Badges";
import { allowedTransitions, isOverdue, snagCode } from "../lib/defects";
import {
  formatDate,
  formatDateTime,
  relativeDay,
  statusLabel,
} from "../lib/format";
import { useAppStore, useCurrentUser } from "../store/useAppStore";

export function DefectDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useCurrentUser()!;
  const defects = useAppStore((s) => s.defects);
  const people = useAppStore((s) => s.people);
  const projects = useAppStore((s) => s.projects);
  const updateStatus = useAppStore((s) => s.updateStatus);
  const assignDefect = useAppStore((s) => s.assignDefect);
  const addComment = useAppStore((s) => s.addComment);
  const addPhoto = useAppStore((s) => s.addPhoto);
  const setPin = useAppStore((s) => s.setPin);
  const [comment, setComment] = useState("");

  const defect = defects.find((d) => d.id === id);
  const project = projects.find((p) => p.id === defect?.projectId);
  const floor = project?.floors.find((f) => f.id === defect?.floorId);
  const assignee = people.find((p) => p.id === defect?.assigneeId);
  const reporter = people.find((p) => p.id === defect?.reporterId);
  const personById = useMemo(
    () => Object.fromEntries(people.map((p) => [p.id, p])),
    [people],
  );

  if (!defect || !project) {
    return (
      <p className="text-stone-500">
        That snag is not on the book.{" "}
        <Link to="/app/defects" className="underline">
          Back to register
        </Link>
      </p>
    );
  }

  const overdue = isOverdue(defect);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1 text-sm text-stone-500 hover:text-ink"
      >
        <ArrowLeft size={14} /> Back
      </button>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] tracking-[0.2em] text-stone-500">
            {snagCode(defect.snagNumber)} · {project.code} · {defect.unit}
          </p>
          <h2 className="mt-1 max-w-3xl font-display text-3xl">{defect.title}</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            <SeverityBadge severity={defect.severity} />
            <StatusBadge status={defect.status} />
            <TradeChip trade={defect.trade} />
            {overdue && (
              <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-semibold text-red-800">
                Overdue {defect.dueDate ? relativeDay(defect.dueDate) : ""}
              </span>
            )}
          </div>
        </div>
        <div className="rounded-xl border border-rule bg-white p-4 text-sm">
          <p>
            <span className="text-stone-500">Due</span>{" "}
            {formatDate(defect.dueDate)}
          </p>
          <p className="mt-1">
            <span className="text-stone-500">Logged</span>{" "}
            {formatDate(defect.createdAt)} by {reporter?.name}
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <section className="rounded-xl border border-rule bg-white p-5">
            <h3 className="font-display text-lg">What we found</h3>
            <p className="mt-2 leading-relaxed text-ink-soft">{defect.description}</p>
            <p className="mt-3 text-sm text-stone-500">
              {floor?.name} · {defect.locationNote}
            </p>
          </section>

          <section className="rounded-xl border border-rule bg-white p-5">
            <h3 className="font-display text-lg">Evidence</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {defect.photos.map((photo) => (
                <figure key={photo.id} className="overflow-hidden rounded-lg border border-rule">
                  <img src={photo.url} alt={photo.caption ?? defect.title} className="h-44 w-full object-cover" />
                  <figcaption className="px-3 py-2 text-xs text-stone-500">
                    {photo.caption ?? "Site photo"} · {formatDateTime(photo.takenAt)}
                  </figcaption>
                </figure>
              ))}
            </div>
            <label className="mt-3 inline-flex cursor-pointer text-sm text-safety hover:underline">
              Attach a photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === "string") {
                      addPhoto(defect.id, reader.result, file.name);
                    }
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </label>
          </section>

          <section className="rounded-xl border border-rule bg-white p-5">
            <h3 className="font-display text-lg">Site notes</h3>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                addComment(defect.id, comment);
                setComment("");
              }}
            >
              <input
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={`Note as ${user.name}…`}
                className="flex-1 rounded-md border border-rule bg-paper px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-paper"
              >
                Post
              </button>
            </form>
            <ol className="mt-5 space-y-4">
              {defect.activity.map((item) => {
                const actor = personById[item.actorId];
                return (
                  <li key={item.id} className="flex gap-3">
                    <Avatar initials={actor?.initials ?? "?"} className="mt-0.5 h-7 w-7" />
                    <div>
                      <p className="text-sm">
                        <span className="font-medium">{actor?.name ?? "Unknown"}</span>{" "}
                        <span className="text-stone-500">{item.message}</span>
                      </p>
                      <p className="font-mono text-[11px] text-stone-400">
                        {formatDateTime(item.at)} · {item.kind}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="rounded-xl border border-rule bg-white p-5">
            <h3 className="font-display text-lg">Workflow</h3>
            <p className="mt-1 text-sm text-stone-500">
              Next legal moves from {statusLabel(defect.status).toLowerCase()}.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {allowedTransitions(defect.status).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => updateStatus(defect.id, status)}
                  className="rounded-md border border-rule px-3 py-1.5 text-sm hover:bg-paper"
                >
                  {statusLabel(status)}
                </button>
              ))}
            </div>
            <label className="mt-4 block text-sm">
              <span className="font-mono text-[10px] uppercase tracking-widest text-stone-400">
                Assignee
              </span>
              <select
                className="mt-1 w-full rounded-md border border-rule bg-paper px-2 py-2"
                value={defect.assigneeId ?? ""}
                onChange={(e) => assignDefect(defect.id, e.target.value || null)}
              >
                <option value="">Unassigned</option>
                {people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.company}
                  </option>
                ))}
              </select>
            </label>
            <p className="mt-2 text-sm text-stone-500">
              Currently {assignee ? `${assignee.name} (${assignee.company})` : "unassigned"}
            </p>
          </section>
          {floor && (
            <FloorPlan
              floor={floor}
              defects={[defect]}
              selectedId={defect.id}
              interactive
              onPlace={(x, y) => setPin(defect.id, x, y)}
            />
          )}
        </aside>
      </div>
    </div>
  );
}
