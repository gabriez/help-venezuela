'use client';

interface HeaderProps {
  onFilterClick: () => void;
}

// SVG: hamburger menu / filter icon
function FilterIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="4" y1="6" x2="20" y2="6" />
      <line x1="8" y1="12" x2="20" y2="12" />
      <line x1="12" y1="18" x2="20" y2="18" />
    </svg>
  );
}

// SVG: notification bell — no unread badge for v1
function BellIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

export default function Header({ onFilterClick }: HeaderProps) {
  return (
    <header className="min-h-14 px-3 flex items-center justify-between bg-surface-container-low border-b border-outline-variant shrink-0 gap-1">
      {/* Left: icon + title */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-xl shrink-0 leading-none" role="img" aria-label="Mapa">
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
        <span className="inline-flex items-center justify-center h-10 px-4 text-sm font-medium rounded-md text-on-surface-variant cursor-default">
          Alertas
        </span>
        <span className="inline-flex items-center justify-center h-10 px-4 text-sm font-medium rounded-md text-on-surface-variant cursor-default">
          Recursos
        </span>
      </nav>

      {/* Right: controls */}
      <div className="flex items-center gap-0.5">
        {/* Filter toggle — mobile only */}
        <button
          onClick={onFilterClick}
          className="md:hidden inline-flex items-center justify-center w-12 h-12 rounded-md text-on-surface-variant hover:bg-surface-container"
          aria-label="Abrir filtros"
        >
          <FilterIcon />
        </button>

        {/* Notifications */}
        <button
          className="inline-flex items-center justify-center w-12 h-12 rounded-md text-on-surface-variant hover:bg-surface-container"
          aria-label="Notificaciones"
        >
          <BellIcon />
        </button>
      </div>
    </header>
  );
}
