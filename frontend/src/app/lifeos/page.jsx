"use client";
import Tasks from "@/components/Tasks";
import Goals from "@/components/Goals";
import { useTasks } from "@/hooks/useTasks";

// YYYY-MM-DD in your local time, matching what the database sends.
const key = (d) => d.toLocaleDateString("en-CA");

export default function LifeOS() {
  const store = useTasks();
  const week = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; });
  const overdue = store.tasks.filter((t) => !t.done && t.due && t.due < key(new Date()));
  return (
    <>
      <h1 className="text-3xl font-bold">LifeOS</h1>
      <Goals />
      <section className="panel">
        <h2 className="text-lg font-semibold">Next 7 days</h2>
        {overdue.length > 0 && <p className="text-amber-300">Overdue: {overdue.map((t) => t.title).join(", ")}</p>}
        {week.map((d) => (
          <p key={key(d)} className="border-b border-line py-2">
            <strong>{d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}: </strong>
            {store.tasks.filter((t) => !t.done && t.due === key(d)).map((t) => t.title).join(", ") || "Nothing due"}
          </p>
        ))}
      </section>
      <Tasks {...store} />
    </>
  );
}
