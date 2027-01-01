"use client";
import { useEffect, useState } from "react";
import { useTasks } from "@/hooks/useTasks";
import { PW_LINK, PROFILES } from "@/lib/upsc";

const EMPTY = { done: {}, logs: [] };

// key={id} restarts the planner on switching, so profiles never mix.
export default function Upsc() {
  const [id, setId] = useState("upsc");
  return (
    <>
      <select className="field" value={id} onChange={(e) => setId(e.target.value)} aria-label="Study profile">
        {Object.entries(PROFILES).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
      </select>
      <Planner key={id} profile={PROFILES[id]} />
    </>
  );
}

function Planner({ profile }) {
  const { label, tag, key: KEY, syllabus: SYLLABUS, routines: ROUTINES, phases: PHASES } = profile;
  const [data, setData] = useState(EMPTY);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [day, setDay] = useState(Object.keys(ROUTINES)[0]);
  const [topic, setTopic] = useState("");
  const [minutes, setMinutes] = useState("");
  const [message, setMessage] = useState("");
  const { tasks, add } = useTasks();

  useEffect(() => {
    try {
      setData({ ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) });
      setReady(true);
    } catch { setError("Saved UPSC data could not be read. Changes will not be saved."); }
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch { setError("Could not save in this browser."); }
  }, [data, ready]);

  const topics = Object.values(SYLLABUS).flat();
  const percent = Math.round((topics.filter((t) => data.done[t]).length / topics.length) * 100);
  const hours = (data.logs.reduce((sum, l) => sum + l.minutes, 0) / 60).toFixed(1);

  function addPlan() {
    // skip blocks already open in the task list, to avoid duplicates
    const fresh = ROUTINES[day].filter((r) => !tasks.some((t) => !t.done && t.title === `${tag}: ${r}`));
    fresh.forEach((r) => add(`${tag}: ${r}`, "High"));
    setMessage(fresh.length ? `Added ${fresh.length} tasks to LifeOS.` : "Those tasks are already in LifeOS.");
  }
  function log(e) {
    e.preventDefault();
    const entry = { id: crypto.randomUUID(), date: new Date().toLocaleDateString("en-IN"), topic: topic.trim(), minutes: Number(minutes) };
    if (!entry.topic || entry.minutes <= 0) return;
    setData((d) => ({ ...d, logs: [entry, ...d.logs] }));
    setTopic(""); setMinutes("");
  }

  return (
    <>
      <header className="panel">
        <h1 className="text-3xl font-bold">{label}</h1>
        <p className="text-slate-300">Syllabus {percent}% covered, {hours} hours logged.</p>
        <a href={PW_LINK} target="_blank" rel="noreferrer" className="btn mt-3 inline-block">Open Physics Wallah</a>
      </header>
      {error && <p role="alert" className="text-amber-300">{error}</p>}

      <section className="panel space-y-3">
        <h2 className="text-lg font-semibold">Today’s plan</h2>
        <select className="field" value={day} onChange={(e) => { setDay(e.target.value); setMessage(""); }} aria-label="Type of day">
          {Object.keys(ROUTINES).map((k) => <option key={k}>{k}</option>)}
        </select>
        <ul className="list-disc pl-5">{ROUTINES[day].map((r) => <li key={r}>{r}</li>)}</ul>
        <button className="btn" onClick={addPlan}>Add to my tasks</button>
        <p role="status" className="text-slate-300">{message}</p>
      </section>

      <section className="panel space-y-3">
        <h2 className="text-lg font-semibold">Log a PW lecture or study session</h2>
        <form onSubmit={log} className="flex flex-wrap gap-2">
          <input className="field flex-1" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Lecture or topic" aria-label="Topic" required />
          <input className="field w-28" type="number" min="1" max="720" value={minutes} onChange={(e) => setMinutes(e.target.value)} placeholder="Minutes" aria-label="Minutes" required />
          <button className="btn">Save session</button>
        </form>
        <ul className="space-y-1 text-slate-300">
          {data.logs.slice(0, 8).map((l) => (
            <li key={l.id} className="flex justify-between gap-3">
              <span>{l.date}: {l.topic} ({l.minutes} min)</span>
              <button onClick={() => setData((d) => ({ ...d, logs: d.logs.filter((x) => x.id !== l.id) }))}>Remove</button>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel grid gap-4 sm:grid-cols-2">
        {Object.entries(SYLLABUS).map(([paper, list]) => (
          <fieldset key={paper}>
            <legend className="font-semibold">{paper}</legend>
            {list.map((t) => (
              <label key={t} className="flex gap-2 py-1">
                <input type="checkbox" checked={!!data.done[t]} onChange={() => setData((d) => ({ ...d, done: { ...d.done, [t]: !d.done[t] } }))} />
                {t}
              </label>
            ))}
          </fieldset>
        ))}
      </section>

      <section className="panel">
        <h2 className="text-lg font-semibold">Your roadmap</h2>
        {PHASES.map(([when, what]) => <p key={when} className="mt-2"><strong>{when}:</strong> {what}</p>)}
      </section>
    </>
  );
}
