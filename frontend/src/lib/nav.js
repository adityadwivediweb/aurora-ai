import { LayoutDashboard, Bot, ListChecks, Telescope, Code2, GraduationCap, Library, FileText, Settings, Landmark, Terminal } from "lucide-react";

// One list drives the sidebar, the placeholder pages and the module cards.
export const NAV = [
  { slug: "", label: "Overview", icon: LayoutDashboard },
  { slug: "command", label: "Command", icon: Terminal },
  { slug: "assistant", label: "AI Assistant", icon: Bot },
  { slug: "lifeos", label: "LifeOS", icon: ListChecks },
  { slug: "upsc", label: "UPSC", icon: Landmark },
  { slug: "research", label: "Research Lab", icon: Telescope },
  { slug: "code", label: "Code Studio", icon: Code2 },
  { slug: "skilltwin", label: "SkillTwin", icon: GraduationCap },
  { slug: "knowledge", label: "Knowledge Hub", icon: Library, phase: 3 },
  { slug: "documents", label: "My Documents", icon: FileText },
  { slug: "settings", label: "Settings", icon: Settings, phase: 2 },
];
