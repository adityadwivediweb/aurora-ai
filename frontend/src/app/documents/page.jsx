"use client";
import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/documents";

export default function Documents() {
  const [docs, setDocs] = useState([]);
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState(null);
  const [status, setStatus] = useState("");

  async function call(path = "", options) {
    const res = await fetch(API + path, options);
    const data = await res.json();
    if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Request rejected.");
    return data;
  }
  // Runs an action and shows progress or the error.
  async function run(message, action) {
    setStatus(message);
    try { await action(); setStatus(""); } catch (err) { setStatus(err.message); }
  }
  useEffect(() => { run("Loading...", async () => setDocs(await call())); }, []);

  function upload(e) {
    const input = e.target;
    const body = new FormData();
    if (!input.files[0]) return;
    body.append("file", input.files[0]);
    run("Reading your PDF...", async () => {
      const doc = await call("", { method: "POST", body });
      setDocs((d) => [doc, ...d]);
    }).then(() => (input.value = ""));
  }
  function ask(e) {
    e.preventDefault();
    setResult(null);
    run("Searching your notes...", async () =>
      setResult(await call("/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question }) })));
  }
  function remove(id) {
    if (window.confirm("Delete this document?"))
      run("Deleting...", async () => { await call(`/${id}`, { method: "DELETE" }); setDocs((d) => d.filter((x) => x.id !== id)); });
  }

  return (
    <>
      <h1 className="text-3xl font-bold">My Documents</h1>
      <section className="panel space-y-3">
        <label className="block">Add a PDF (up to 10 MB)<input type="file" accept="application/pdf" onChange={upload} className="field mt-2 block w-full" /></label>
        {docs.map((d) => (
          <p key={d.id} className="flex justify-between gap-3"><span>{d.name}</span><button onClick={() => remove(d.id)}>Delete</button></p>
        ))}
      </section>
      <form onSubmit={ask} className="panel flex flex-wrap gap-2">
        <input className="field flex-1" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Ask about your notes" aria-label="Question" minLength={3} maxLength={300} required />
        <button className="btn">Ask</button>
      </form>
      <p role="status">{status}</p>
      {result && (
        <article className="panel space-y-3">
          <p className="whitespace-pre-wrap">{result.answer}</p>
          <p className="text-slate-400">{result.sources.join("; ")}</p>
        </article>
      )}
    </>
  );
}
