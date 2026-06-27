"use client";

import { useState } from "react";
import { X, Phone, MapPin, Clock, PackagePlus } from "lucide-react";
import { ENTITY_CONFIGS } from "@/lib/constants";
import type { EmergencyEntity, ResourceItem } from "@/types";
import ResourceModal from "@/components/center/ResourceModal";

interface CenterSheetProps {
	center: EmergencyEntity;
	onClose: () => void;
	onUpdateResources: (centerId: string, resources: ResourceItem[]) => void;
}

const TTL_MS = 15 * 60 * 1000; // 15 minutes

function formatTimestamp(iso: string): string {
	const d = new Date(iso);
	return d.toLocaleString("es-VE", {
		day: "2-digit",
		month: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
	});
}

function timeAgo(iso: string): string {
	const diff = Date.now() - new Date(iso).getTime();
	const mins = Math.floor(diff / 60000);
	if (mins < 1) return "ahora";
	if (mins < 60) return `hace ${mins} min`;
	const hrs = Math.floor(mins / 60);
	return `hace ${hrs}h`;
}

/** Resolve display status considering the 15min TTL. */
function resolveStatus(res: ResourceItem): ResourceItem["status"] {
	if (res.status === "covered") return "covered";
	const age = Date.now() - new Date(res.timestamp).getTime();
	if (age > TTL_MS) return "unconfirmed";
	return res.status;
}

const STATUS_BADGE: Record<
	ResourceItem["status"],
	{ label: string; icon: string; className: string }
> = {
	covered: {
		label: "Cubierto",
		icon: "✅",
		className: "text-tertiary",
	},
	needed: {
		label: "Necesario",
		icon: "🔄",
		className: "text-secondary",
	},
	unconfirmed: {
		label: "Sin confirmar",
		icon: "❓",
		className: "text-on-surface-variant",
	},
};

export default function CenterSheet({
	center,
	onClose,
	onUpdateResources,
}: CenterSheetProps) {
	const [resourceModalOpen, setResourceModalOpen] = useState(false);

	const config = ENTITY_CONFIGS[center.type];
	const isHospital = center.type === "hospital";
	const resources = center.resources ?? [];

	const handleAddResource = (newRes: ResourceItem) => {
		onUpdateResources(center.id, [...resources, newRes]);
		setResourceModalOpen(false);
	};

	const handleToggleResource = (index: number) => {
		const updated = resources.map((r, i) => {
			if (i !== index) return r;
			const nextStatus: ResourceItem["status"] =
				r.status === "covered" ? "needed" : "covered";
			return {
				...r,
				status: nextStatus,
				timestamp: new Date().toISOString(), // reset timer on manual toggle
			};
		});
		onUpdateResources(center.id, updated);
	};

	return (
		<>
			{/* Backdrop */}
			<div
				className="fixed inset-0 z-[110] bg-black/50 md:bg-black/30"
				onClick={onClose}
			/>

			{/* Panel — mobile: bottom sheet, desktop: side panel */}
			<div
				className={`
fixed z-[120] bg-surface-container-low border-outline-variant
          md:top-0 md:right-0 md:left-auto md:h-full md:w-[380px] md:border-l
          bottom-0 left-0 right-0 h-full max-h-full rounded-t-2xl md:rounded-t-none
          flex flex-col
          animate-in-up
        `}
			>
				{/* Pull handle — mobile only */}
				<div className="flex justify-center pt-2 pb-1 md:hidden">
					<div className="w-10 h-1 rounded-full bg-outline" />
				</div>

				{/* Close button */}
				<div className="flex justify-end px-3 pt-1 md:pt-3">
					<button
						onClick={onClose}
						className="inline-flex items-center justify-center w-10 h-10 rounded-md text-on-surface-variant hover:bg-surface-container"
						aria-label="Cerrar"
					>
						<X size={20} />
					</button>
				</div>

				{/* Scrollable content */}
				<div className="flex-1 overflow-y-auto px-4 pb-4 space-y-4">
					{/* Header: name + type badge */}
					<div>
						<div className="flex items-start justify-between gap-2">
							<h2 className="font-heading text-headline-md text-on-surface">
								{center.name}
							</h2>
						</div>
						<span
							className="inline-flex items-center gap-1.5 mt-1 px-3 py-1 rounded-full text-xs font-semibold"
							style={{
								backgroundColor: `${config.color}20`,
								color: config.color,
							}}
						>
							<span
								className="w-2 h-2 rounded-full shrink-0"
								style={{ backgroundColor: config.color }}
							/>
							{config.label}
						</span>
					</div>

					{/* Contact & location */}
					<div className="space-y-2 text-sm text-on-surface-variant">
						{center.address && (
							<div className="flex items-start gap-2">
								<MapPin size={16} className="shrink-0 mt-0.5" />
								<span className="text-on-surface">{center.address}</span>
							</div>
						)}
						{center.phone && (
							<div className="flex items-center gap-2">
								<Phone size={16} className="shrink-0" />
								<a
									href={`tel:${center.phone}`}
									className="text-primary font-bold text-base hover:underline"
								>
									{center.phone}
								</a>
							</div>
						)}
						<div className="flex items-center gap-2">
							<Clock size={16} className="shrink-0" />
							<span>Actualizado: {formatTimestamp(center.timestamp)}</span>
						</div>
					</div>

					{/* Hospital-only fields */}
					{isHospital &&
						(center.injuredCount !== undefined ||
							center.availableBeds !== undefined) && (
							<div className="grid grid-cols-2 gap-3">
								{center.injuredCount !== undefined && (
									<div className="bg-surface-container rounded-lg p-3 text-center">
										<div className="text-2xl font-bold text-error">
											{center.injuredCount}
										</div>
										<div className="text-xs text-on-surface-variant mt-1">
											Heridos atendidos
										</div>
									</div>
								)}
								{center.availableBeds !== undefined && (
									<div className="bg-surface-container rounded-lg p-3 text-center">
										<div className="text-2xl font-bold text-tertiary">
											{center.availableBeds}
										</div>
										<div className="text-xs text-on-surface-variant mt-1">
											Puestos disponibles
										</div>
									</div>
								)}
							</div>
						)}

					{/* Description */}
					{center.description && (
						<p className="text-sm text-on-surface leading-relaxed">
							{center.description}
						</p>
					)}

					{/* Resources section */}
					<div>
						<div className="flex items-center justify-between mb-2">
							<h3 className="font-heading text-headline-sm text-on-surface">
								Recursos
							</h3>
							<button
								onClick={() => setResourceModalOpen(true)}
								className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-primary/15 text-primary text-sm font-semibold hover:bg-primary/25"
							>
								<PackagePlus size={16} />
								Agregar
							</button>
						</div>

						{resources.length === 0 ? (
							<p className="text-sm text-on-surface-variant py-3">
								No hay recursos registrados aún. Agregá el primero.
							</p>
						) : (
							<div className="space-y-1.5">
								{resources.map((res, i) => {
									const displayStatus = resolveStatus(res);
									const badge = STATUS_BADGE[displayStatus];
									return (
										<button
											key={i}
											onClick={() => handleToggleResource(i)}
											className="w-full text-left flex items-center justify-between px-3 py-2.5 rounded-md bg-surface-container text-sm hover:bg-surface-container-high transition-none"
										>
											<div className="min-w-0">
												<span className="block text-on-surface truncate">
													{res.name}
												</span>
												<span className="block text-xs text-on-surface-variant mt-0.5">
													{timeAgo(res.timestamp)}
												</span>
											</div>
											<span
												className={`shrink-0 flex items-center gap-1 ml-3 text-xs font-semibold ${badge.className}`}
											>
												<span>{badge.icon}</span>
												{badge.label}
											</span>
										</button>
									);
								})}
							</div>
						)}
					</div>
				</div>

				{/* Footer actions */}
				<div className="flex items-center gap-2 px-4 py-3 border-t border-outline-variant shrink-0">
					{/* <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container text-sm text-on-surface-variant font-medium hover:bg-surface-container-high">
						<Flag size={16} />
						Reportar
					</button> */}
					{/* <button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container text-sm text-on-surface-variant font-medium hover:bg-surface-container-high">
						<Share2 size={16} />
						Compartir
					</button> */}
				</div>
			</div>

			{/* Resource Modal */}
			<ResourceModal
				open={resourceModalOpen}
				resources={resources}
				onAdd={handleAddResource}
				onToggle={handleToggleResource}
				onClose={() => setResourceModalOpen(false)}
			/>

			<style jsx>{`
        .animate-in-up {
          animation: slideUp 0.2s ease-out;
        }
        @keyframes slideUp {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        @media (min-width: 768px) {
          .animate-in-up {
            animation: slideIn 0.15s ease-out;
          }
          @keyframes slideIn {
            from {
              transform: translateX(100%);
            }
            to {
              transform: translateX(0);
            }
          }
        }
      `}</style>
		</>
	);
}
