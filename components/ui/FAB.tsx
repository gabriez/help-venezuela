"use client";

interface FabProps {
	onClick?: () => void;
}

export default function Fab({ onClick }: FabProps) {
	return (
		<button
			onClick={onClick}
			className="fixed bottom-24 right-4 z-[101] h-14 px-5 rounded-xl bg-primary text-on-primary flex items-center justify-center font-semibold text-sm shadow-lg hover:bg-primary/90"
			aria-label="Reportar un centro o solicitud"
		>
			Reportar
		</button>
	);
}
