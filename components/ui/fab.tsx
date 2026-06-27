'use client';

// SVG: plus icon
function PlusIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
    >
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

export default function Fab() {
  return (
    <button
      className="fixed bottom-20 right-4 z-40 w-14 h-14 rounded-xl bg-primary text-on-primary flex items-center justify-center"
      aria-label="Agregar nuevo centro o solicitud"
    >
      <PlusIcon />
    </button>
  );
}
