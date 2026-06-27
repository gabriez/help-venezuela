"use client";

import { CheckCircle2, Clock, Plus, RefreshCw, X } from "lucide-react";
import { useCallback, useState } from "react";
import { resolveResourceStatus, resourceTimeAgo } from "@/lib/resources";
import type { ResourceItem } from "@/types";

interface ResourceModalProps {
  open: boolean;
  resources: ResourceItem[];
  onAdd: (resource: ResourceItem) => void;
  onToggle: (index: number) => void;
  onClose: () => void;
}

// resolveStatus and timeAgo moved to lib/resources.ts

const STATUS_STYLES: Record<
  ResourceItem["status"],
  { bg: string; dot: string; label: string }
> = {
  covered: {
    bg: "bg-tertiary/10",
    dot: "bg-tertiary",
    label: "Cubierto",
  },
  needed: {
    bg: "bg-secondary/10",
    dot: "bg-secondary",
    label: "Necesario",
  },
};

export default function ResourceModal({
  open,
  resources,
  onAdd,
  onToggle,
  onClose,
}: ResourceModalProps) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("und");
  const [customUnit, setCustomUnit] = useState("");

  const UNIT_OPTIONS = ["ml", "und", "cj", "bto", "kg", "grs", "lts"];

  const handleAdd = useCallback(() => {
    const trimmed = name.trim();
    if (!trimmed) return;

    const qty = quantity.trim() || undefined;
    const unitVal = unit === "otro" ? customUnit.trim() || undefined : unit;

    const newRes: ResourceItem = {
      name: trimmed,
      ...(qty ? { quantity: qty } : {}),
      ...(unitVal ? { unit: unitVal } : {}),
      status: "needed",
      timestamp: new Date().toISOString(),
    };

    onAdd(newRes);
    setName("");
    setQuantity("");
    setUnit("und");
    setCustomUnit("");
  }, [name, quantity, unit, customUnit, onAdd]);

  if (!open) return null;

  const resolved = resources.map((r, i) => ({
    item: r,
    displayStatus: resolveResourceStatus(r),
    index: i,
  }));

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-[200] bg-black/60" onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
        <div className="w-full max-w-[420px] max-h-[90vh] bg-surface-container-low border border-outline-variant rounded-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant shrink-0">
            <h2 className="font-heading text-headline-sm text-on-surface">
              Recursos
            </h2>
            <button
              onClick={onClose}
              className="inline-flex items-center justify-center w-10 h-10 rounded-md text-on-surface-variant hover:bg-surface-container"
              aria-label="Cerrar"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {/* Add resource form */}
            <div className="space-y-3">
              <label className="block font-sans text-sm font-semibold text-on-surface">
                Agregar recurso
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Agua potable, Camas, Kits médicos..."
                className="w-full h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAdd();
                }}
              />

              <div className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="Cantidad"
                  className="w-28 h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
                />
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="flex-1 h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
                >
                  {UNIT_OPTIONS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                  <option value="otro">Otro</option>
                </select>
              </div>

              {unit === "otro" && (
                <input
                  type="text"
                  value={customUnit}
                  onChange={(e) => setCustomUnit(e.target.value)}
                  placeholder="Ej: litros, paquetes, raciones..."
                  className="w-full h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
                />
              )}

              <button
                onClick={handleAdd}
                disabled={!name.trim()}
                className="flex items-center justify-center gap-2 w-full h-12 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90 disabled:opacity-50"
              >
                <Plus size={18} />
                Agregar recurso
              </button>
            </div>

            {/* Divider */}
            {resources.length > 0 && (
              <div className="border-t border-outline-variant" />
            )}

            {/* Resources list */}
            {resources.length > 0 && (
              <div>
                <h3 className="font-sans text-sm font-semibold text-on-surface mb-3">
                  Recursos registrados ({resources.length})
                </h3>
                <div className="space-y-2">
                  {resolved.map(({ item, displayStatus, index }) => {
                    const style = STATUS_STYLES[displayStatus];
                    return (
                      <button
                        key={index}
                        onClick={() => onToggle(index)}
                        className="w-full text-left flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-surface-container hover:bg-surface-container-high transition-none"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${style.dot}`}
                          />
                          <div className="min-w-0">
                            <span className="block text-sm text-on-surface truncate">
                              {item.name}
                            </span>
                            {item.quantity && (
                              <span className="block text-xs text-on-surface-variant mt-0.5">
                                {item.quantity}
                                {item.unit ? ` ${item.unit}` : ""}
                              </span>
                            )}
                            <span className="flex items-center gap-1 text-xs text-on-surface-variant mt-0.5">
                              <Clock size={11} />
                              {resourceTimeAgo(item.timestamp)}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${style.bg}`}
                          style={{
                            color:
                              displayStatus === "covered"
                                ? "var(--color-tertiary)"
                                : displayStatus === "needed"
                                  ? "var(--color-secondary)"
                                  : "var(--color-on-surface-variant)",
                          }}
                        >
                          {displayStatus === "covered" && (
                            <CheckCircle2 size={12} />
                          )}
                          {displayStatus === "needed" && (
                            <RefreshCw size={12} />
                          )}

                          {style.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
