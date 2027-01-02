"use client";
import { useState } from "react";

const LISTS = [["roadmap", "Roadmap"], ["projects", "Projects to build"], ["questions", "Mock interview questions"], ["resume_tips", "Resume tips"]];

export default function SkillTwin() {
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setResult(null); setStatus("Analysing...");
    try {
      const res = await fetch("http://127.0.0.1:8000/skilltwin", { method: "POST", body: new FormData(e.target) });
      const data = await res.json();
      if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Check the job description is at least 30 characters.");
      setResult(data); setStatus("");
    } catch (err) { setStatus(err.message); }
    setBusy(false);
  }

  return (
    <>
      <h1 className="text-3xl font-bold">SkillTwin</h1>
      <form onSubmit={submit} className="panel space-y-3">
        <label className="block">Resume (PDF)<input name="file" type="file" accept="application/pdf" className="field mt-2 block w-full" required /></label>
        <label className="block">Job description<textarea name="job" rows={6} className="field mt-2 block w-full" minLength={30} maxLength={5000} required /></label>
        <button className="btn" disabled={busy}>Analyse</button>
      </form>
      <p role="status">{status}</p>
      {result && (
        <>
          <section className="panel space-y-2">
            <h2 className="text-2xl font-bold">Skill match: {result.score}%</h2>
            <p className="text-slate-400">{result.found} of {result.total} listed job skills found in your resume. This is not a hiring prediction.</p>
            {result.skills.map((s) => (
              <p key={s.name}><strong>{s.found ? "Found" : "Gap"}: {s.name}.</strong> {s.evidence}</p>
            ))}
          </section>
          {LISTS.map(([key, title]) => (
            <section key={key} className="panel">
              <h2 className="text-lg font-semibold">{title}</h2>
              <ul className="list-disc pl-5">{result[key].map((x) => <li key={x}>{x}</li>)}</ul>
            </section>
          ))}
        </>
      )}
    </>
  );
}
