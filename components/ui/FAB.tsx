"use client";

import { useState } from "react";
import { Plus, Building2, HandHeart } from "lucide-react";

interface FabProps {
	onCenterClick?: () => void;
	onRequestClick?: () => void;
}

export default function Fab({ onCenterClick, onRequestClick }: FabProps) {
	const [open, setOpen] = useState(false);

	const handleToggle = () => setOpen((prev) => !prev);

	const handleCenter = () => {
		setOpen(false);
		onCenterClick?.();
	};

	const handleRequest = () => {
		setOpen(false);
		onRequestClick?.();
	};

	return (
		<>
			{/* Backdrop when open */}
			{open && (
				<div className="fixed inset-0 z-[100]" onClick={() => setOpen(false)} />
			)}

			{/* Action buttons (visible when open) */}
			{open && (
				<>
					{/* Pedir ayuda */}
					<button
						onClick={handleRequest}
						className="fixed bottom-56 right-4 z-[101] flex items-center gap-3 h-14 px-5 rounded-xl bg-secondary text-on-secondary font-semibold text-sm shadow-lg hover:bg-secondary/90 animate-fade-in"
					>
						<HandHeart size={20} />
						Pedir ayuda
					</button>

					{/* Publicar centro */}
					<button
						onClick={handleCenter}
						className="fixed bottom-40 right-4 z-[101] flex items-center gap-3 h-14 px-5 rounded-xl bg-primary text-on-primary font-semibold text-sm shadow-lg hover:bg-primary/90 animate-fade-in"
						style={{ animationDelay: "40ms" }}
					>
						<Building2 size={20} />
						Publicar centro
					</button>
				</>
			)}

			{/* Main FAB */}
			<button
				onClick={handleToggle}
				className={`fixed bottom-24 right-4 z-[101] w-14 h-14 rounded-xl bg-primary text-on-primary flex items-center justify-center shadow-lg hover:bg-primary/90 transition-transform duration-150 ${
					open ? "rotate-45" : ""
				}`}
				aria-label={open ? "Cerrar menú" : "Abrir menú de reporte"}
				data-tour="fab"
				id="tour-fab"
			>
				<Plus size={24} strokeWidth={2.5} />
			</button>

			<style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-fade-in {
          animation: fadeIn 0.15s ease-out both;
        }
      `}</style>
		</>
	);
}
