"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Tasks from "@/components/Tasks";
import { useTasks } from "@/hooks/useTasks";
import { NAV } from "@/lib/nav";

// Reads one list from the backend. null means it could not be loaded.
function useList(path) {
  const [list, setList] = useState(null);
  useEffect(() => {
    fetch(`http://127.0.0.1:8000/${path}`).then((r) => (r.ok ? r.json() : null)).then(setList).catch(() => {});
  }, [path]);
  return list;
}

export default function Overview() {
  const store = useTasks();
  const goals = useList("goals");
  const research = useList("research");
  const docs = useList("documents");
  const [now, setNow] = useState(null); // set in the browser, so the time is yours
  useEffect(() => setNow(new Date()), []);

  const today = now?.toLocaleDateString("en-CA");
  const total = store.tasks.length;
  const done = store.tasks.filter((t) => t.done).length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const due = store.tasks.filter((t) => !t.done && t.due && t.due <= today).length;
  const next = goals?.find((g) => g.deadline >= today);
  const hour = now?.getHours();
  const greeting = !now ? "Welcome" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const count = (list, word) => (list ? `${list.length} ${word}` : "Not loaded");

  const stats = [
    ["Open tasks", total - done],
    ["Due or overdue", due],
    ["Goals", goals?.length ?? "–"],
    ["Research reports", research?.length ?? "–"],
  ];
  const modules = [
    ["assistant", "Turn a sentence into tasks"],
    ["research", count(research, "saved reports")],
    ["documents", count(docs, "PDFs to ask about")],
    ["code", "Review a GitHub file"],
    ["skilltwin", "Check your skill gaps"],
    ["upsc", "UPSC and MBBS planner"],
  ];

  return (
    <>
      <header className="panel flex flex-wrap items-center justify-between gap-6">
        <div>
          <p className="text-slate-300">{now?.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
          <h1 className="bg-gradient-to-r from-white via-violet to-blue bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">{greeting}</h1>
          <p className="mt-2 text-slate-300">{next ? `Next goal: ${next.title}, by ${next.deadline}` : "Set a goal in LifeOS to see it here."}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/assistant" className="btn">Ask Aurora</Link>
            <Link href="/lifeos" className="field">Plan my week</Link>
          </div>
        </div>
        <div role="img" aria-label={`${percent}% of tasks complete`} className="grid size-36 place-items-center rounded-full shadow-[0_0_50px_rgb(56_189_248/.35)]"
          style={{ background: `conic-gradient(#38bdf8, #ffffff ${percent}%, rgb(255 255 255 / .1) ${percent}%)` }}>
          <span className="grid size-28 place-items-center rounded-full bg-navy text-3xl font-bold">{percent}%</span>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <div key={label} className="panel">
            <dt className="text-sm text-slate-400">{label}</dt>
            <dd className="text-3xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <Tasks {...store} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map(([slug, text]) => {
          const { label, icon: Icon } = NAV.find((n) => n.slug === slug);
          return (
            <Link key={slug} href={`/${slug}`} className="panel">
              <Icon className="mb-3 text-blue" />
              <h2 className="font-semibold">{label}</h2>
              <p className="text-sm text-slate-400">{text}</p>
            </Link>
          );
        })}
      </div>

      {research?.length > 0 && (
        <section className="panel">
          <h2 className="text-lg font-semibold">Recent research</h2>
          {research.slice(0, 3).map((r) => <Link key={r.id} href="/research" className="block border-b border-white/10 py-2">{r.topic}</Link>)}
        </section>
      )}
    </>
  );
}
