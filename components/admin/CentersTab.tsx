"use client";

import {
  CheckCircle2,
  Edit,
  Eye,
  EyeOff,
  PackagePlus,
  Pencil,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import CenterForm from "@/components/center/CenterForm";
import ResourceModal from "@/components/center/ResourceModal";
import { useApp } from "@/lib/AppContext";
import { ENTITY_CONFIGS } from "@/lib/constants";
import { resolveResourceStatus } from "@/lib/resources";
import type { EmergencyEntity, ResourceItem } from "@/types";

	export default function CentersTab() {
	  const {
	    centers,
	    removeCenter,
	    updateCenter,
	    updateResources,
	    addLogEntry,
	  } = useApp();
	  const [showHidden, setShowHidden] = useState(false);
	  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
	  const [editCenter, setEditCenter] = useState<EmergencyEntity | null>(null);
	  const [resourceCenterId, setResourceCenterId] = useState<string | null>(
	    null,
	  );
	  const [editResourceIndex, setEditResourceIndex] = useState<
	    number | undefined
	  >(undefined);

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
          Centros ({centers.length})
        </h2>
      </div>

      <div className="space-y-1.5">
        {centers.map((c) => {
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
                    onClick={() => setEditCenter(c)}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md text-primary hover:bg-primary/10"
                    aria-label="Editar centro"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => toggleExpand(c.id)}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-md text-on-surface-variant hover:bg-surface-container-high"
                    aria-label="Expandir"
                  >
                    {isExpanded ? <EyeOff size={16} /> : <Eye size={16} />}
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
                    }[displayStatus];
                    const StatusIcon = statusConfig.icon;
                    return (
                      <div
                        key={`${res.name}-${i}`}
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
                                onClick={() => {
                                  setResourceCenterId(c.id);
                                  setEditResourceIndex(i);
                                }}
                                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-on-surface-variant hover:bg-surface-container-high shrink-0"
                                aria-label={`Editar ${res.name}`}
                              >
                                <Pencil size={14} />
                              </button>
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
                {/* Add resource button */}
                {isExpanded && (
                  <button
                    onClick={() => {
                      setResourceCenterId(c.id);
                      setEditResourceIndex(undefined);
                    }}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-primary hover:text-primary/80"
                  >
                    <PackagePlus size={14} />
                    Agregar recurso
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Edit center modal */}
        {editCenter && (
          <CenterForm
            open={!!editCenter}
            onClose={() => setEditCenter(null)}
            onSubmit={(updated) => {
              updateCenter(updated.id, updated);
              setEditCenter(null);
              addLogEntry(
                "Centro editado",
                `Se editó "${updated.name}"`,
              );
            }}
            initialCenter={editCenter}
          />
        )}

        {/* Resource modal */}
        {resourceCenterId &&
          (() => {
            const center = centers.find((c) => c.id === resourceCenterId);
            if (!center) return null;
            const resources = center.resources ?? [];
            return (
              <ResourceModal
                open={!!resourceCenterId}
                resources={resources}
                onAdd={(newRes) => {
                  updateResources(center.id, [...resources, newRes]);
                  setResourceCenterId(null);
                  addLogEntry(
                    "Recurso agregado",
                    `Se agregó "${newRes.name}" al centro`,
                  );
                }}
                onUpdate={(index, updated) => {
                  const updatedList = resources.map((r, i) =>
                    i === index ? updated : r,
                  );
                  updateResources(center.id, updatedList);
                  setResourceCenterId(null);
                  addLogEntry(
                    "Recurso editado",
                    `Se editó "${updated.name}" del centro`,
                  );
                }}
                editOnOpenIndex={editResourceIndex}
                onClose={() => {
                  setResourceCenterId(null);
                  setEditResourceIndex(undefined);
                }}
              />
            );
          })()}
      </div>
    );
  }
