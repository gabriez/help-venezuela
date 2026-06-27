'use client';

interface BottomBarProps {
  centerCount: number;
  requestCount: number;
}

export default function BottomBar({ centerCount, requestCount }: BottomBarProps) {
  return (
    <div className="min-h-14 px-4 bg-surface-container-low border-t border-outline-variant flex items-center justify-center gap-5 shrink-0">
      <div className="flex items-center gap-2">
        <span className="text-base leading-none" role="img" aria-label="Ubicación">
          📍
        </span>
        <span className="font-mono text-data-mono text-on-surface">{centerCount}</span>
        <span className="text-sm text-on-surface-variant">centros</span>
      </div>

      <div className="w-px h-5 bg-outline-variant" aria-hidden="true" />

      <div className="flex items-center gap-2">
        <span className="text-base leading-none" role="img" aria-label="Ayuda">
          🆘
        </span>
        <span className="font-mono text-data-mono text-on-surface">{requestCount}</span>
        <span className="text-sm text-on-surface-variant">solicitudes activas</span>
      </div>
    </div>
  );
}
