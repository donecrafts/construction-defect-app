import { useNavigate } from "react-router-dom";
import { people } from "../data/seed";
import { roleLabel } from "../lib/format";
import { useAppStore, useCurrentUser } from "../store/useAppStore";
import { Avatar } from "../components/Badges";
import { useEffect } from "react";

export function LoginPage() {
  const signIn = useAppStore((s) => s.signIn);
  const user = useCurrentUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate("/app", { replace: true });
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-ink text-paper">
      <div className="mx-auto grid min-h-screen max-w-6xl lg:grid-cols-[1.1fr_0.9fr]">
        <section className="relative hidden overflow-hidden lg:block">
          <img
            src="https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1600&q=80"
            alt="Concrete structure under construction"
            className="h-full w-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/20" />
          <div className="absolute bottom-10 left-10 right-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-amber-400">
              Northline Build · QA
            </p>
            <h1 className="mt-3 max-w-lg font-display text-5xl leading-tight text-paper">
              Every snag, from first photo to signed-off handover.
            </h1>
            <p className="mt-4 max-w-md text-stone-300">
              SiteLedger is a construction defect book for site managers,
              inspectors, and trades — punch lists that actually close.
            </p>
          </div>
        </section>
        <section className="flex flex-col justify-center px-8 py-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-amber-400">
            SiteLedger
          </p>
          <h2 className="mt-3 font-display text-4xl">Step onto site</h2>
          <p className="mt-3 max-w-md text-stone-400">
            This demo keeps everything in your browser. Pick a role to see the
            same job through a manager, inspector, or trade contractor lens.
          </p>
          <div className="mt-8 grid gap-3">
            {people.map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => {
                  signIn(person.id);
                  navigate("/app");
                }}
                className="flex items-center gap-4 rounded-xl border border-white/10 bg-stone-900 px-4 py-3 text-left transition hover:border-amber-400/60 hover:bg-stone-800"
              >
                <Avatar initials={person.initials} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-paper">{person.name}</span>
                  <span className="block truncate text-sm text-stone-500">
                    {roleLabel(person.role)} · {person.company}
                  </span>
                </span>
                <span className="font-mono text-[10px] uppercase tracking-widest text-amber-500">
                  Enter
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
