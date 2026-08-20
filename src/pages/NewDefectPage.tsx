import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FloorPlan } from "../components/FloorPlan";
import { SEVERITIES, TRADES } from "../lib/defects";
import { severityLabel, tradeLabel } from "../lib/format";
import type { Severity, Trade } from "../types";
import {
  useActiveProject,
  useAppStore,
} from "../store/useAppStore";

export function NewDefectPage() {
  const navigate = useNavigate();
  const project = useActiveProject();
  const people = useAppStore((s) => s.people);
  const createDefect = useAppStore((s) => s.createDefect);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [trade, setTrade] = useState<Trade>("finishes");
  const [severity, setSeverity] = useState<Severity>("major");
  const [floorId, setFloorId] = useState(project?.floors[0]?.id ?? "");
  const [unit, setUnit] = useState(project?.floors[0]?.units[0] ?? "");
  const [locationNote, setLocationNote] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [pin, setPin] = useState<{ x: number; y: number } | undefined>();
  const [photoUrl, setPhotoUrl] = useState<string>();
  const [error, setError] = useState("");

  const floor = project?.floors.find((f) => f.id === floorId) ?? project?.floors[0];

  if (!project) return null;

  return (
    <form
      className="grid gap-6 xl:grid-cols-[1fr_0.9fr]"
      onSubmit={(e) => {
        e.preventDefault();
        if (title.trim().length < 8) {
          setError("Give the snag a proper title — at least 8 characters.");
          return;
        }
        const created = createDefect({
          projectId: project.id,
          title,
          description,
          trade,
          severity,
          floorId: floor?.id ?? project.floors[0].id,
          unit,
          locationNote,
          pin,
          assigneeId: assigneeId || null,
          dueDate: dueDate ? new Date(dueDate).toISOString() : null,
          photoUrl,
        });
        navigate(`/app/defects/${created.id}`);
      }}
    >
      <div className="space-y-4 rounded-xl border border-rule bg-white p-5">
        <div>
          <h2 className="font-display text-2xl">Log a snag</h2>
          <p className="text-sm text-stone-500">
            Capture it while you are still looking at it. Photos and a pin beat
            a memory every time.
          </p>
        </div>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <label className="block text-sm">
          Title
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full rounded-md border border-rule bg-paper px-3 py-2"
            placeholder="e.g. Shower tray falls reverse to waste"
          />
        </label>
        <label className="block text-sm">
          Description
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="mt-1 w-full rounded-md border border-rule bg-paper px-3 py-2"
            placeholder="What you saw, measured, or tested."
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            Trade
            <select
              className="mt-1 w-full rounded-md border border-rule bg-paper px-2 py-2"
              value={trade}
              onChange={(e) => setTrade(e.target.value as Trade)}
            >
              {TRADES.map((t) => (
                <option key={t} value={t}>
                  {tradeLabel(t)}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Severity
            <select
              className="mt-1 w-full rounded-md border border-rule bg-paper px-2 py-2"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as Severity)}
            >
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  {severityLabel(s)}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Floor
            <select
              className="mt-1 w-full rounded-md border border-rule bg-paper px-2 py-2"
              value={floorId}
              onChange={(e) => {
                const next = project.floors.find((f) => f.id === e.target.value);
                setFloorId(e.target.value);
                setUnit(next?.units[0] ?? "");
              }}
            >
              {project.floors.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Unit / area
            <select
              className="mt-1 w-full rounded-md border border-rule bg-paper px-2 py-2"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            >
              {(floor?.units ?? []).map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="block text-sm">
          Location note
          <input
            value={locationNote}
            onChange={(e) => setLocationNote(e.target.value)}
            className="mt-1 w-full rounded-md border border-rule bg-paper px-3 py-2"
            placeholder="Soffit above glazing, north wall, grid C/10…"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">
            Assign to
            <select
              className="mt-1 w-full rounded-md border border-rule bg-paper px-2 py-2"
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
            >
              <option value="">Leave unassigned</option>
              {people.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {p.company}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Due date
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 w-full rounded-md border border-rule bg-paper px-3 py-2"
            />
          </label>
        </div>
        <label className="block text-sm">
          Photo
          <input
            type="file"
            accept="image/*"
            className="mt-1 block w-full text-sm"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === "string") setPhotoUrl(reader.result);
              };
              reader.readAsDataURL(file);
            }}
          />
        </label>
        {photoUrl && (
          <img src={photoUrl} alt="Preview" className="h-40 w-full rounded-lg object-cover" />
        )}
        <button
          type="submit"
          className="rounded-md bg-amber-500 px-5 py-2.5 text-sm font-semibold text-ink hover:bg-amber-400"
        >
          Save to the book
        </button>
      </div>
      {floor && (
        <div>
          <p className="mb-2 text-sm text-stone-500">
            Click the floor plate to pin the location
            {pin ? ` · ${pin.x.toFixed(0)}, ${pin.y.toFixed(0)}` : ""}.
          </p>
          <FloorPlan
            floor={floor}
            defects={
              pin
                ? [
                    {
                      id: "draft",
                      snagNumber: 0,
                      projectId: project.id,
                      title,
                      description,
                      trade,
                      severity,
                      status: "open",
                      floorId: floor.id,
                      unit,
                      locationNote,
                      pin,
                      assigneeId: null,
                      reporterId: "",
                      dueDate: null,
                      createdAt: "",
                      updatedAt: "",
                      photos: [],
                      activity: [],
                    },
                  ]
                : []
            }
            selectedId="draft"
            interactive
            onPlace={(x, y) => setPin({ x, y })}
          />
        </div>
      )}
    </form>
  );
}
