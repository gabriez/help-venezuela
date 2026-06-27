"use client";

import { useState } from "react";
import {
	EyeOff,
	Trash2,
	ChevronDown,
	ChevronRight,
	X,
	CheckCircle2,
	RefreshCw,
	Clock,
} from "lucide-react";
import type { ResourceItem } from "@/types";
import { useApp } from "@/lib/AppContext";
import { ENTITY_CONFIGS } from "@/lib/constants";
import { resolveResourceStatus } from "@/lib/resources";

export default function CentersTab() {
	const { centers, removeCenter, updateResources, addLogEntry } = useApp();
	const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
	const [showHidden, setShowHidden] = useState(false);
	const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

	const visible = centers.filter((c) => !hiddenIds.has(c.id));
	const hidden = centers.filter((c) => hiddenIds.has(c.id));

	const handleHide = (id: string, name: string) => {
		setHiddenIds((prev) => new Set(prev).add(id));
		addLogEntry("Centro oculto", `Se ocultó "${name}" del mapa`);
	};

	const handleUnhide = (id: string) => {
		setHiddenIds((prev) => {
			const next = new Set(prev);
			next.delete(id);
			return next;
		});
	};

	const handleDelete = (id: string, name: string) => {
		removeCenter(id);
		addLogEntry("Centro eliminado", `Se eliminó "${name}" permanentemente`);
	};

	const handleDeleteResource = (
		centerId: string,
		resources: ResourceItem[],
		index: number,
		resourceName: string,
	) => {
		const updated = resources.filter((_, i) => i !== index);
		updateResources(centerId, updated);
		addLogEntry("Recurso eliminado", `Se eliminó "${resourceName}" del centro`);
	};

	const toggleExpand = (id: string) => {
		setExpandedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	};

	if (centers.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center py-20 text-on-surface-variant">
				<p className="text-sm">No hay centros registrados.</p>
			</div>
		);
	}

	return (
		<div className="p-4 space-y-4">
			<div className="flex items-center justify-between">
				<h2 className="font-heading text-headline-sm text-on-surface">
					Centros ({visible.length})
				</h2>
				{hidden.length > 0 && (
					<button
						onClick={() => setShowHidden(!showHidden)}
						className="inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
					>
						{showHidden ? (
							<ChevronDown size={14} />
						) : (
							<ChevronRight size={14} />
						)}
						Ocultos ({hidden.length})
					</button>
				)}
			</div>

			<div className="space-y-1.5">
				{visible.map((c) => {
					const config = ENTITY_CONFIGS[c.type];
					const isExpanded = expandedIds.has(c.id);
					const resources = c.resources ?? [];
					return (
						<div key={c.id}>
							<div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-surface-container">
								<span
									className="w-2.5 h-2.5 rounded-full shrink-0"
									style={{ backgroundColor: config?.color ?? "#666" }}
								/>
								<button
									onClick={() => toggleExpand(c.id)}
									className="flex-1 min-w-0 text-left"
								>
									<span className="block text-sm text-on-surface truncate">
										{c.name}
									</span>
									<span className="text-xs text-on-surface-variant">
										{config?.label ?? c.type} ·{" "}
										{new Date(c.timestamp).toLocaleDateString("es-VE")}
										{resources.length > 0 &&
											` · ${resources.length} recurso${resources.length !== 1 ? "s" : ""}`}
									</span>
								</button>
								<div className="flex items-center gap-1 shrink-0">
									<button
										onClick={() => handleHide(c.id, c.name)}
										className="inline-flex items-center justify-center w-9 h-9 rounded-md text-on-surface-variant hover:bg-surface-container-high"
										aria-label="Ocultar"
									>
										<EyeOff size={16} />
									</button>
									<button
										onClick={() => handleDelete(c.id, c.name)}
										className="inline-flex items-center justify-center w-9 h-9 rounded-md text-error hover:bg-error/10"
										aria-label="Eliminar"
									>
										<Trash2 size={16} />
									</button>
								</div>
							</div>

							{/* Recursos expandibles */}
							{isExpanded && (
								<div className="ml-5 pl-4 border-l-2 border-outline-variant space-y-1 mt-1 mb-2">
									{resources.length === 0 && (
										<p className="text-xs text-on-surface-variant px-3 py-2">
											Sin recursos registrados
										</p>
									)}
										{resources.map((res, i) => {
											const displayStatus = resolveResourceStatus(res);
											const statusConfig = {
												covered: {
													icon: CheckCircle2,
													color: "text-tertiary",
													label: "Cubierto",
												},
												needed: {
													icon: RefreshCw,
													color: "text-secondary",
													label: "Necesario",
												},
												unconfirmed: {
													icon: Clock,
													color: "text-on-surface-variant",
													label: "Sin confirmar",
												},
											}[displayStatus];
											const StatusIcon = statusConfig.icon;
											return (
												<div
													key={i}
													className="flex items-center gap-2 px-3 py-2 rounded-md bg-surface-container-low"
												>
													<div className="flex-1 min-w-0">
														<span className="block text-sm text-on-surface truncate">
															{res.name}
														</span>
														{res.quantity && (
															<span className="block text-xs text-tertiary font-semibold">
																{res.quantity}
																{res.unit ? ` ${res.unit}` : ""}
															</span>
														)}
													</div>
													<span
														className={`inline-flex items-center gap-1 text-xs font-semibold ${statusConfig.color}`}
													>
														<StatusIcon size={12} />
														{statusConfig.label}
													</span>
													<button
														onClick={() =>
															handleDeleteResource(
																c.id,
																resources,
																i,
																res.name,
															)
														}
														className="inline-flex items-center justify-center w-8 h-8 rounded-md text-error hover:bg-error/10 shrink-0"
														aria-label={`Eliminar ${res.name}`}
													>
														<X size={14} />
													</button>
												</div>
											);
										})}
								</div>
							)}
						</div>
					);
				})}
			</div>

			{/* Hidden centers */}
			{showHidden && hidden.length > 0 && (
				<div className="space-y-1.5">
					<h3 className="text-sm font-semibold text-on-surface-variant">
						Ocultos
					</h3>
					{hidden.map((c) => (
						<div
							key={c.id}
							className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-surface-container-low opacity-60"
						>
							<span className="flex-1 text-sm text-on-surface truncate">
								{c.name}
							</span>
							<button
								onClick={() => handleUnhide(c.id)}
								className="text-xs font-semibold text-primary hover:underline"
							>
								Mostrar
							</button>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
