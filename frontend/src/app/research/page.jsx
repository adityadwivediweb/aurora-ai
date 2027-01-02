"use client";
import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/research";

export default function Research() {
  const [topic, setTopic] = useState("");
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function call(url, options) {
    const res = await fetch(url, options);
    const data = await res.json();
    if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Request rejected.");
    return data;
  }
  useEffect(() => { call(API).then(setReports).catch(() => setStatus("Could not reach the backend.")); }, []);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setStatus("Searching and summarising...");
    try {
      const report = await call(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic }) });
      setReports((r) => [report, ...r]);
      setTopic(""); setStatus("Saved. Check the sources before relying on it.");
    } catch (err) { setStatus(err.message); }
    setBusy(false);
  }
  async function remove(id) {
    if (!window.confirm("Delete this report?")) return;
    try {
      await call(`${API}/${id}`, { method: "DELETE" });
      setReports((r) => r.filter((x) => x.id !== id));
    } catch (err) { setStatus(err.message); }
  }

  return (
    <>
      <h1 className="text-3xl font-bold">Research Lab</h1>
      <form onSubmit={submit} className="panel flex flex-wrap gap-2">
        <input className="field flex-1" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Ayushman Bharat: aims and challenges" aria-label="Topic" minLength={3} maxLength={300} required />
        <button className="btn" disabled={busy}>Research</button>
      </form>
      <p role="status">{status}</p>
      {reports.map((r) => (
        <article key={r.id} className="panel space-y-3">
          <h2 className="text-lg font-semibold">{r.topic}</h2>
          <p className="whitespace-pre-wrap">{r.summary}</p>
          <ol className="list-decimal pl-5 text-blue">
            {r.sources.map((s) => (
              <li key={s.url}>{/^https?:/.test(s.url) ? <a className="underline" href={s.url} target="_blank" rel="noreferrer">{s.title}</a> : s.title}</li>
            ))}
          </ol>
          <button onClick={() => remove(r.id)}>Delete</button>
        </article>
      ))}
    </>
  );
}
