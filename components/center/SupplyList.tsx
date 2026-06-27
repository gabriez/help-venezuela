"use client";

import { useMemo, useState } from "react";
import { X, Clock, Building2, Hospital, Package, Search } from "lucide-react";
import { ENTITY_CONFIGS } from "@/lib/constants";
import { EntityType } from "@/types";
import type { EmergencyEntity, ResourceItem } from "@/types";

interface SupplyListProps {
	open: boolean;
	centers: EmergencyEntity[];
	onClose: () => void;
}

const TTL_MS = 15 * 60 * 1000;

function resolveStatus(res: ResourceItem): ResourceItem["status"] {
	if (res.status === "covered") return "covered";
	const age = Date.now() - new Date(res.timestamp).getTime();
	if (age > TTL_MS) return "unconfirmed";
	return res.status;
}

function timeAgo(iso: string): string {
	const diff = Date.now() - new Date(iso).getTime();
	const mins = Math.floor(diff / 60000);
	if (mins < 1) return "ahora";
	if (mins < 60) return `hace ${mins} min`;
	const hrs = Math.floor(mins / 60);
	return `hace ${hrs}h`;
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

type FilterType =
	| "all"
	| EntityType.Shelter
	| EntityType.Hospital
	| EntityType.Acopio;

const FILTERS: { key: FilterType; label: string }[] = [
	{ key: "all", label: "Todos" },
	{ key: EntityType.Hospital, label: "Hospital" },
	{ key: EntityType.Acopio, label: "Acopio" },
	{ key: EntityType.Shelter, label: "Refugio" },
];

const FILTER_ICONS: Record<FilterType, React.ReactNode> = {
	all: null,
	[EntityType.Hospital]: <Hospital size={14} />,
	[EntityType.Acopio]: <Package size={14} />,
	[EntityType.Shelter]: <Building2 size={14} />,
};

export default function SupplyList({
	open,
	centers,
	onClose,
}: SupplyListProps) {
	const [filter, setFilter] = useState<FilterType>("all");
	const [searchQuery, setSearchQuery] = useState("");

	const filtered = useMemo(() => {
		const q = searchQuery.toLowerCase().trim();
		return centers
			.filter((c) => filter === "all" || c.type === filter)
			.filter(
				(c) =>
					c.resources &&
					c.resources.length > 0 &&
					(!q || c.name.toLowerCase().includes(q)),
			);
	}, [centers, filter, searchQuery]);

	if (!open) return null;

	return (
		<>
			{/* Backdrop */}
			<div
				className="fixed inset-0 z-[110] bg-black/50 md:bg-black/30"
				onClick={onClose}
			/>

			{/* Panel */}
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

				{/* Header */}
				<div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant shrink-0">
					<h2 className="font-heading text-headline-sm text-on-surface">
						Suministros
					</h2>
					<button
						onClick={onClose}
						className="inline-flex items-center justify-center w-10 h-10 rounded-md text-on-surface-variant hover:bg-surface-container"
						aria-label="Cerrar"
					>
						<X size={20} />
					</button>
				</div>

				{/* Search input */}
				<div className="px-4 pt-3 shrink-0">
					<div className="flex items-center gap-2 h-11 px-3 rounded-lg bg-surface-container border border-outline-variant">
						<Search size={16} className="shrink-0 text-on-surface-variant" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder="Buscar por nombre de centro..."
							className="flex-1 bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none"
						/>
						{searchQuery && (
							<button
								onClick={() => setSearchQuery("")}
								className="text-on-surface-variant hover:text-on-surface text-xs"
							>
								✕
							</button>
						)}
					</div>
				</div>

				{/* Filter chips */}
				<div className="flex items-center gap-2 px-4 py-3 border-b border-outline-variant overflow-x-auto shrink-0">
					{FILTERS.map((f) => (
						<button
							key={f.key}
							onClick={() => setFilter(f.key)}
							className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-sm font-semibold whitespace-nowrap transition-none ${
								filter === f.key
									? "bg-primary text-on-primary"
									: "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
							}`}
						>
							{FILTER_ICONS[f.key]}
							{f.label}
						</button>
					))}
				</div>

				{/* Content */}
				<div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
					{filtered.length === 0 ? (
						<p className="text-sm text-on-surface-variant text-center py-8">
							No hay suministros registrados
							{filter !== "all" ? " para este tipo" : ""}.
						</p>
					) : (
						filtered.map((center) => {
							const config = ENTITY_CONFIGS[center.type];
							const resources = center.resources ?? [];
							return (
								<div key={center.id}>
									{/* Center header */}
									<div className="flex items-center gap-2 mb-2">
										<span
											className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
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
										<span className="font-sans text-sm font-semibold text-on-surface truncate">
											{center.name}
										</span>
									</div>

									{/* Resources */}
									<div className="space-y-1">
										{resources.map((res, i) => {
											const displayStatus = resolveStatus(res);
											const badge = STATUS_BADGE[displayStatus];
											return (
												<div
													key={i}
													className="flex items-center justify-between px-3 py-2 rounded-md bg-surface-container text-sm"
												>
													<div className="min-w-0">
														<span className="block text-on-surface truncate">
															{res.name}
														</span>
														<span className="flex items-center gap-1 text-xs text-on-surface-variant mt-0.5">
															<Clock size={11} />
															{timeAgo(res.timestamp)}
														</span>
													</div>
													<span
														className={`shrink-0 flex items-center gap-1 ml-3 text-xs font-semibold ${badge.className}`}
													>
														<span>{badge.icon}</span>
														{badge.label}
													</span>
												</div>
											);
										})}
									</div>
								</div>
							);
						})
					)}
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
