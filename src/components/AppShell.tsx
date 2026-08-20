import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Plus,
  RotateCcw,
  ScrollText,
  Users,
} from "lucide-react";
import { useAppStore, useActiveProject, useCurrentUser } from "../store/useAppStore";
import { Avatar } from "./Badges";
import { cn, roleLabel } from "../lib/format";

const nav = [
  { to: "/app", label: "Board", icon: LayoutDashboard, end: true },
  { to: "/app/defects", label: "Snags", icon: ClipboardList },
  { to: "/app/projects", label: "Projects", icon: MapPinned },
  { to: "/app/reports", label: "Punch list", icon: ScrollText },
  { to: "/app/team", label: "Trades", icon: Users },
];

export function AppShell() {
  const user = useCurrentUser();
  const project = useActiveProject();
  const projects = useAppStore((s) => s.projects);
  const setActiveProject = useAppStore((s) => s.setActiveProject);
  const signOut = useAppStore((s) => s.signOut);
  const resetDemo = useAppStore((s) => s.resetDemo);
  const navigate = useNavigate();

  if (!user) return null;

  return (
    <div className="flex min-h-screen flex-col bg-paper lg:flex-row">
      <aside className="no-print flex w-full shrink-0 flex-col bg-ink text-stone-200 lg:sticky lg:top-0 lg:h-screen lg:w-[15.5rem]">
        <div className="border-b border-white/10 px-5 py-5">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-amber-400">
            SiteLedger
          </p>
          <p className="mt-1 font-display text-xl text-paper">Defect book</p>
        </div>
        <div className="px-4 pt-4">
          <label className="font-mono text-[10px] uppercase tracking-widest text-stone-500">
            Active project
          </label>
          <select
            className="mt-1 w-full rounded-md border border-white/10 bg-stone-900 px-2 py-2 text-sm text-paper"
            value={project?.id}
            onChange={(e) => setActiveProject(e.target.value)}
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.code} · {p.name}
              </option>
            ))}
          </select>
        </div>
        <nav className="mt-4 flex flex-1 flex-row flex-wrap gap-1 px-3 lg:flex-col">
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition",
                  isActive
                    ? "bg-amber-500/15 text-amber-200"
                    : "text-stone-400 hover:bg-white/5 hover:text-paper",
                )
              }
            >
              <item.icon size={16} />
              {item.label}
            </NavLink>
          ))}
          <NavLink
            to="/app/defects/new"
            className="mt-3 flex items-center justify-center gap-2 rounded-md bg-amber-500 px-3 py-2 text-sm font-semibold text-ink hover:bg-amber-400"
          >
            <Plus size={16} />
            Log a snag
          </NavLink>
        </nav>
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <Avatar initials={user.initials} />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-paper">{user.name}</p>
              <p className="truncate text-xs text-stone-500">{roleLabel(user.role)}</p>
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                resetDemo();
                navigate("/app");
              }}
              className="flex flex-1 items-center justify-center gap-1 rounded-md border border-white/10 px-2 py-1.5 text-xs text-stone-400 hover:text-paper"
            >
              <RotateCcw size={12} />
              Reset
            </button>
            <button
              type="button"
              onClick={() => {
                signOut();
                navigate("/");
              }}
              className="flex flex-1 items-center justify-center gap-1 rounded-md border border-white/10 px-2 py-1.5 text-xs text-stone-400 hover:text-paper"
            >
              <LogOut size={12} />
              Sign out
            </button>
          </div>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print flex items-center justify-between border-b border-rule px-8 py-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-stone-500">
              {project?.code} · {project?.client}
            </p>
            <h1 className="font-display text-2xl text-ink">{project?.name}</h1>
          </div>
          <p className="max-w-sm text-right text-sm text-ink-soft">
            {project?.address}
          </p>
        </header>
        <main className="flex-1 px-8 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
