"use client";

import { CircleHelp } from "lucide-react";
import type { HelpButtonProps } from "@/types";

export default function HelpButton({ onClick }: HelpButtonProps) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center w-12 h-12 rounded-xl bg-surface-container/80 backdrop-blur-xl border border-outline-variant text-primary hover:bg-surface-container-high"
      aria-label="Ayuda / Tour de la aplicación"
    >
      <CircleHelp size={28} strokeWidth={1.5} />
    </button>
  );
}
