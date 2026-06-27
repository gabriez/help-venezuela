"use client";

import { X, Flag, Share2, Phone, MapPin, Clock } from "lucide-react";
import { ENTITY_CONFIGS } from "@/lib/constants";
import type { EmergencyEntity } from "@/types";

interface CenterSheetProps {
	center: EmergencyEntity;
	onClose: () => void;
}

/** Format an ISO timestamp to a compact local string. */
function formatTimestamp(iso: string): string {
	const d = new Date(iso);
	return d.toLocaleString("es-VE", {
		day: "2-digit",
		month: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
	});
}

const STATUS_LABELS: Record<string, { label: string; icon: string }> = {
	covered: { label: "Cubierto", icon: "✅" },
	needed: { label: "Necesita", icon: "🔄" },
	unconfirmed: { label: "Sin confirmar", icon: "❓" },
};

const STATUS_COLORS: Record<string, string> = {
	covered: "text-tertiary",
	needed: "text-secondary",
	unconfirmed: "text-on-surface-variant",
};

export default function CenterSheet({ center, onClose }: CenterSheetProps) {
	const config = ENTITY_CONFIGS[center.type];
	const isHospital = center.type === "hospital";

	return (
		<>
			{/* Backdrop */}
			<div
				className="fixed inset-0 z-[60] bg-black/50 md:bg-black/30"
				onClick={onClose}
			/>

			{/* Panel — mobile: bottom sheet, desktop: side panel */}
			<div
				className={`
          fixed z-[70] bg-surface-container-low border-outline-variant
          md:top-0 md:right-0 md:h-full md:w-[380px] md:border-l
          bottom-0 left-0 right-0 max-h-[85%] rounded-t-2xl md:rounded-t-none pb-[var(--safe-bottom)]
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

					{/* Resources */}
					{center.resources && center.resources.length > 0 && (
						<div>
							<h3 className="font-heading text-headline-sm text-on-surface mb-2">
								Recursos
							</h3>
							<div className="space-y-1.5">
								{center.resources.map((res, i) => {
									const statusInfo =
										STATUS_LABELS[res.status] ?? STATUS_LABELS.unconfirmed;
									const statusColor =
										STATUS_COLORS[res.status] ?? STATUS_COLORS.unconfirmed;
									return (
										<div
											key={i}
											className="flex items-center justify-between px-3 py-2 rounded-md bg-surface-container text-sm"
										>
											<span className="text-on-surface">{res.name}</span>
											<span
												className={`flex items-center gap-1 text-xs font-semibold ${statusColor}`}
											>
												<span>{statusInfo.icon}</span>
												{statusInfo.label}
											</span>
										</div>
									);
								})}
							</div>
						</div>
					)}
				</div>

				{/* Footer actions */}
				<div className="flex items-center gap-2 px-4 py-3 border-t border-outline-variant shrink-0">
					<button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container text-sm text-on-surface-variant font-medium hover:bg-surface-container-high">
						<Flag size={16} />
						Reportar
					</button>
					<button className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-container text-sm text-on-surface-variant font-medium hover:bg-surface-container-high">
						<Share2 size={16} />
						Compartir
					</button>
				</div>
			</div>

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
