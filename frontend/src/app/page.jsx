"use client";
import Link from "next/link";
import Tasks from "@/components/Tasks";
import { useTasks } from "@/hooks/useTasks";
import { NAV } from "@/lib/nav";

export default function Overview() {
  const store = useTasks();
  const total = store.tasks.length;
  const done = store.tasks.filter((t) => t.done).length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  const modules = [
    ["lifeos", "Plan your day and finish tasks."],
    ["research", "No research yet. Arrives in Phase 3."],
    ["code", "No coding activity yet. Arrives in Phase 4."],
    ["skilltwin", "No career progress yet. Arrives in Phase 5."],
  ];
  return (
    <>
      <header className="panel flex flex-wrap items-center gap-6 bg-gradient-to-br from-violet/30 to-blue/10">
        <div role="img" aria-label={`${percent}% of tasks complete`} className="grid size-28 place-items-center rounded-full"
          style={{ background: `conic-gradient(#8b5cf6, #4f8cff ${percent}%, #27305c ${percent}%)` }}>
          <span className="grid size-22 place-items-center rounded-full bg-navy text-2xl font-bold">{percent}%</span>
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-bold">Welcome to Aurora</h1>
          <p className="text-slate-300">{done} of {total} tasks done, {total - done} still open.</p>
          <Link href="/assistant" className="btn mt-3 inline-block">Open AI Assistant</Link>
        </div>
      </header>
      <Tasks {...store} />
      <div className="grid gap-4 sm:grid-cols-2">
        {modules.map(([slug, text]) => {
          const { label, icon: Icon } = NAV.find((n) => n.slug === slug);
          return (
            <Link key={slug} href={`/${slug}`} className="panel hover:border-violet">
              <Icon className="mb-2 text-blue" />
              <h2 className="font-semibold">{label}</h2>
              <p className="text-slate-400">{text}</p>
            </Link>
          );
        })}
      </div>
    </>
  );
}
