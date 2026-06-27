'use client';

import { Plus } from 'lucide-react';

export default function Fab() {
  return (
    <button
      className="fixed bottom-20 right-4 z-40 w-14 h-14 rounded-xl bg-primary text-on-primary flex items-center justify-center"
      aria-label="Agregar nuevo centro o solicitud"
    >
      <Plus size={24} strokeWidth={2.5} />
    </button>
  );
}
