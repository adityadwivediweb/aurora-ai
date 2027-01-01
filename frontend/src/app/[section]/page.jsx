import { notFound } from "next/navigation";
import { NAV } from "@/lib/nav";

// One file serves every module that is not built yet.
export const dynamicParams = false;
export const generateStaticParams = () => NAV.filter((n) => n.phase).map((n) => ({ section: n.slug }));

export default async function Section({ params }) {
  const { section } = await params;
  const item = NAV.find((n) => n.slug === section && n.phase);
  if (!item) notFound();
  return (
    <div className="panel">
      <h1 className="text-2xl font-bold">{item.label}</h1>
      <p className="text-slate-400">Not connected yet. We build this in Phase {item.phase}.</p>
    </div>
  );
}
