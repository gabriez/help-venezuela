"use client";

import { Plus } from "lucide-react";

interface FabProps {
	onClick?: () => void;
}

export default function Fab({ onClick }: FabProps) {
	return (
		<button
			onClick={onClick}
			className="fixed bottom-[calc(6rem+var(--safe-bottom))] right-4 z-[101] w-14 h-14 rounded-xl bg-primary text-on-primary flex items-center justify-center"
			aria-label="Agregar nuevo centro o solicitud"
		>
			<Plus size={24} strokeWidth={2.5} />
		</button>
	);
}
