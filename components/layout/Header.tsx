"use client";

interface HeaderProps {
  onMenuToggle: () => void;
  onSupplyListToggle?: () => void;
}

export default function Header({
  onMenuToggle,
  onSupplyListToggle,
}: HeaderProps) {
  return (
    <header className="min-h-14 px-3 flex items-center justify-between bg-surface-container-low border-b border-outline-variant shrink-0 gap-1 pt-[var(--safe-top)]">
      {/* Left: hamburger + title */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          onClick={onMenuToggle}
          className="inline-flex items-center justify-center h-10 px-4 rounded-lg cursor-pointer bg-primary/15 text-primary text-sm font-semibold hover:bg-primary/25"
          aria-label="Abrir panel de filtros"
          data-tour="filters"
        >
          Filtros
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
        <span className="inline-flex items-center justify-center h-10 px-4 text-sm font-semibold rounded-md  bg-primary/15 text-primary cursor-default">
          Mapa
        </span>
      </nav>

      {/* Right: supply list button */}
      <div className="flex items-center gap-0.5">
        {onSupplyListToggle && (
          <button
            onClick={onSupplyListToggle}
            className="inline-flex items-center justify-center h-10 px-4 rounded-lg cursor-pointer bg-primary/15 text-primary text-sm font-semibold hover:bg-primary/25"
            aria-label="Abrir lista de suministros"
            data-tour="supplies"
          >
            Suministros
          </button>
        )}
      </div>
    </header>
  );
}
