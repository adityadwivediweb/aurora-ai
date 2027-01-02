"use client"; // runs in the browser: it uses state and clicks
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { NAV } from "@/lib/nav";

export default function Sidebar() {
  const [open, setOpen] = useState(false); // mobile menu
  const path = usePathname();
  return (
    <aside className="border-b border-white/10 bg-panel/40 backdrop-blur-xl lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r lg:overflow-y-auto">
      <div className="flex items-center justify-between p-4">
        <span className="text-xl font-bold tracking-tight">Aurora AI</span>
        <button className="lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      <nav className={`${open ? "block" : "hidden"} space-y-1 px-3 pb-4 lg:block`}>
        {NAV.map(({ slug, label, icon: Icon }) => (
          <Link key={label} href={`/${slug}`} onClick={() => setOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 ${path === `/${slug}` ? "bg-violet/25 text-white" : "text-slate-300 hover:bg-white/5"}`}>
            <Icon size={18} /> {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
