import { LayoutDashboard, Bot, ListChecks, Telescope, Code2, GraduationCap, Library, FileText, Settings, Landmark } from "lucide-react";

// One list drives the sidebar, the placeholder pages and the module cards.
export const NAV = [
  { slug: "", label: "Overview", icon: LayoutDashboard },
  { slug: "assistant", label: "AI Assistant", icon: Bot, phase: 2 },
  { slug: "lifeos", label: "LifeOS", icon: ListChecks },
  { slug: "upsc", label: "UPSC", icon: Landmark },
  { slug: "research", label: "Research Lab", icon: Telescope, phase: 3 },
  { slug: "code", label: "Code Studio", icon: Code2, phase: 4 },
  { slug: "skilltwin", label: "SkillTwin", icon: GraduationCap, phase: 5 },
  { slug: "knowledge", label: "Knowledge Hub", icon: Library, phase: 3 },
  { slug: "documents", label: "My Documents", icon: FileText, phase: 3 },
  { slug: "settings", label: "Settings", icon: Settings, phase: 2 },
];
