"use client";

import { Bell, Menu } from "lucide-react";

interface HeaderProps {
  onMenuToggle: () => void;
}

export default function Header({ onMenuToggle }: HeaderProps) {
  return (
    <header className="min-h-14 px-3 flex items-center justify-between bg-surface-container-low border-b border-outline-variant shrink-0 gap-1">
      {/* Left: hamburger + title */}
      <div className="flex items-center gap-2 min-w-0">
        {/* Hamburger */}
        <button
          onClick={onMenuToggle}
          className="inline-flex items-center justify-center w-12 h-12 rounded-md text-on-surface-variant hover:bg-surface-container"
          aria-label="Abrir menú lateral"
        >
          <Menu size={22} />
        </button>

        <span
          className="text-xl shrink-0 leading-none"
          role="img"
          aria-label="Mapa"
        >
          🗺️
        </span>
        <h1 className="font-heading font-bold text-base text-on-surface truncate">
          Refugios y Ayuda Ven
        </h1>
      </div>

      {/* Center: nav tabs — desktop only */}
      <nav className="hidden md:flex items-center gap-0.5">
        <span className="inline-flex items-center justify-center h-10 px-4 text-sm font-semibold rounded-md bg-primary/15 text-primary cursor-default">
          Mapa
        </span>
      </nav>

      {/* Right: controls */}
      <div className="flex items-center gap-0.5">
        {/*<button
          className="inline-flex items-center justify-center w-12 h-12 rounded-md text-on-surface-variant hover:bg-surface-container"
          aria-label="Notificaciones"
        >
          <Bell size={22} />
        </button>*/}
      </div>
    </header>
  );
}
