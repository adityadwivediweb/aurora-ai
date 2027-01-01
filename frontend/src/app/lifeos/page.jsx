"use client";
import Tasks from "@/components/Tasks";
import { useTasks } from "@/hooks/useTasks";

export default function LifeOS() {
  return (<><h1 className="text-3xl font-bold">LifeOS</h1><Tasks {...useTasks()} /></>);
}
