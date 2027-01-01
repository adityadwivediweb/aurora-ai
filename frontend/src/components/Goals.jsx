"use client";
import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/goals";

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [error, setError] = useState("");

  async function call(url, options) {
    try {
      const res = await fetch(url, options);
      if (!res.ok) throw new Error();
      setError("");
      return await res.json();
    } catch {
      setError("Could not reach the server. Check the backend is running.");
    }
  }
  useEffect(() => { call(API).then((g) => g && setGoals(g)); }, []);

  async function submit(e) {
    e.preventDefault();
    const form = e.target;
    const goal = { id: crypto.randomUUID(), ...Object.fromEntries(new FormData(form)) };
    const saved = await call(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(goal) });
    if (saved) { setGoals((g) => [...g, saved].sort((a, b) => a.deadline.localeCompare(b.deadline))); form.reset(); }
  }
  async function remove(id) {
    if (window.confirm("Delete this goal?") && (await call(`${API}/${id}`, { method: "DELETE" })))
      setGoals((g) => g.filter((x) => x.id !== id));
  }

  return (
    <section className="panel space-y-3">
      <h2 className="text-lg font-semibold">Goals</h2>
      {error && <p role="alert" className="text-amber-300">{error}</p>}
      <form onSubmit={submit} className="flex flex-wrap gap-2">
        <input name="title" className="field flex-1" placeholder="Finish Anatomy upper limb" aria-label="Goal" maxLength={200} required />
        <select name="student" className="field" aria-label="Student"><option>MBBS</option><option>UPSC</option></select>
        <input name="deadline" type="date" className="field" aria-label="Deadline" required />
        <button className="btn">Add goal</button>
      </form>
      <ul className="space-y-2">
        {goals.map((g) => {
          const days = Math.ceil((new Date(`${g.deadline}T00:00`) - new Date().setHours(0, 0, 0, 0)) / 86400000);
          return (
            <li key={g.id} className="field flex flex-wrap justify-between gap-3">
              <span>{g.student}: {g.title}</span>
              <span className="text-slate-400">{days < 0 ? "Past deadline" : `${days} days left`}</span>
              <button onClick={() => remove(g.id)}>Remove</button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
