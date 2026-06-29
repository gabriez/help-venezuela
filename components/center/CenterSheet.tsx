"use client";

import {
  AlertTriangle,
  Clock,
  Heart,
  MapPin,
  PackagePlus,
  Pencil,
  Phone,
  X,
} from "lucide-react";
import { useState } from "react";
import ResourceModal from "@/components/center/ResourceModal";
import ReportModal from "@/components/ui/ReportModal";
import DonationModal from "@/components/ui/DonationModal";
import { useApp } from "@/lib/AppContext";
import { ENTITY_CONFIGS } from "@/lib/constants";
import { resolveResourceStatus, resourceTimeAgo } from "@/lib/resources";
import type { EmergencyEntity, ResourceItem } from "@/types";
import { EntityType } from "@/types";

interface CenterSheetProps {
  center: EmergencyEntity;
  onClose: () => void;
  onUpdateResources: (centerId: string, resources: ResourceItem[]) => void;
  /** @deprecated only available in admin panel */
  onEditCenter?: (center: EmergencyEntity) => void;
}

function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("es-VE", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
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
};

export default function CenterSheet({
  center,
  onClose,
  onUpdateResources,
  onEditCenter: _onEditCenter,
}: CenterSheetProps) {
  const { updateCenter } = useApp();
  const [resourceModalOpen, setResourceModalOpen] = useState(false);
  const [editResourceIndex, setEditResourceIndex] = useState<
    number | undefined
  >(undefined);
  const [resourceFilter, setResourceFilter] = useState<
    "all" | "covered" | "needed"
  >("all");
  const [showReport, setShowReport] = useState(false);
  const [showDonations, setShowDonations] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState<{
    type: string;
    phone: string;
    description: string;
    errors: Partial<Record<"type" | "phone" | "description", string>>;
  }>({
    type: center.type,
    phone: center.phone ?? "",
    description: center.description ?? "",
    errors: {},
  });

  const config = ENTITY_CONFIGS[center.type];
  const showBeds = center.type === "hospital" || center.type === "shelter";
  const resources = center.resources ?? [];

  const handleAddResource = (newRes: ResourceItem) => {
    onUpdateResources(center.id, [...resources, newRes]);
    setResourceModalOpen(false);
    setEditResourceIndex(undefined);
  };

  const handleUpdateResource = (index: number, updated: ResourceItem) => {
    const updatedList = resources.map((r, i) => (i === index ? updated : r));
    onUpdateResources(center.id, updatedList);
    setEditResourceIndex(undefined);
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
      <div className="fixed inset-0 z-[110] bg-black/30" onClick={onClose} />

      {/* Panel — mobile: fullscreen, desktop: side panel */}
      <div
        className={`
              fixed bg-surface-container-low border-outline-variant
              inset-0
              md:inset-auto md:top-18 md:left-5 md:right-0 md:bottom-3 bottom-1.5 top-1.5
              md:w-[380px] md:border-l
              pb-[var(--safe-bottom)]
              flex flex-col z-120
              animate-hv-slide-up
            `}
      >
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
                <span
                  onClick={() => {
                    if (center.phone) {
                      window.location.href = `tel:${center.phone}`;
                    }
                  }}
                  className="text-primary font-bold text-base hover:underline cursor-pointer"
                >
                  {center.phone}
                </span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Clock size={16} className="shrink-0" />
              <span>Actualizado: {formatTimestamp(center.timestamp)}</span>
            </div>
          </div>

          {/* Vehicle-specific fields */}
          {center.type === "vehicle" && (
            <div className="bg-surface-container rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                  Responsable
                </span>
                <span className="text-sm text-on-surface font-semibold">
                  {center.personName ?? "—"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                  Vehículo
                </span>
                <span className="text-sm text-on-surface">
                  {center.vehicleModel ?? "—"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                  Tipo
                </span>
                <span className="text-sm text-on-surface capitalize">
                  {center.vehicleType === "particular"
                    ? "Vehículo particular"
                    : center.vehicleType === "bus"
                      ? "Bus"
                      : center.vehicleType === "camion"
                        ? "Camión"
                        : (center.vehicleType ?? "—")}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                  Acción
                </span>
                <span className="text-sm text-on-surface">
                  {center.actionType === "transporte-afectado"
                    ? "Transporte a lugar afectado"
                    : center.actionType === "transporte-medico"
                      ? "Transporte a unidades médicas"
                      : center.actionType === "transporte-insumos"
                        ? "Transporte de insumos"
                        : center.actionType === "movilizacion-personal"
                          ? "Movilización de personal"
                          : (center.actionType ?? "—")}
                </span>
              </div>
            </div>
          )}

          {/* Beds section (hospital / shelter) */}
          {showBeds &&
            (center.injuredCount !== undefined ||
              center.availableBeds !== undefined) && (
              <div className="grid grid-cols-2 gap-3">
                {center.injuredCount !== undefined && (
                  <div className="bg-surface-container rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold text-error">
                      {center.injuredCount}
                    </div>
                    <div className="text-xs text-on-surface-variant mt-1">
                      {center.type === "hospital"
                        ? "Heridos atendidos"
                        : "Camas ocupadas"}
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
            <>
              {/* Resource filter chips */}
              <div className="flex items-center gap-1.5 mb-3">
                {(
                  [
                    { key: "all", label: "Todos" },
                    { key: "covered", label: "Cubiertos" },
                    { key: "needed", label: "Necesarios" },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    onClick={() =>
                      setResourceFilter(f.key as typeof resourceFilter)
                    }
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full transition-none ${
                      resourceFilter === f.key
                        ? "bg-primary text-on-primary"
                        : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="space-y-1.5">
                {resources
                  .filter((res) => {
                    const s = resolveResourceStatus(res);
                    return resourceFilter === "all" || resourceFilter === s;
                  })
                  .map((res, i) => {
                    const displayStatus = resolveResourceStatus(res);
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
                          {res.quantity && (
                            <span className="block text-xs text-tertiary mt-0.5 font-semibold">
                              {res.quantity}
                              {res.unit ? ` ${res.unit}` : ""}
                            </span>
                          )}
                          <span className="block text-xs text-on-surface-variant mt-0.5">
                            {resourceTimeAgo(res.timestamp)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`shrink-0 flex items-center gap-1 ml-3 text-xs font-semibold ${badge.className}`}
                          >
                            <span>{badge.icon}</span>
                            {badge.label}
                          </span>
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditResourceIndex(i);
                              setResourceModalOpen(true);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.stopPropagation();
                                setEditResourceIndex(i);
                                setResourceModalOpen(true);
                              }
                            }}
                            className="p-1.5 rounded-md text-on-surface-variant hover:bg-surface-container-high hover:text-primary cursor-pointer"
                            aria-label="Editar recurso"
                          >
                            <Pencil size={14} />
                          </div>
                        </div>
                      </button>
                    );
                  })}
              </div>
            </>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center gap-2 px-4 py-3 border-t border-outline-variant shrink-0">
          <button
            onClick={() => {
              setEditForm({
                type: center.type,
                phone: center.phone ?? "",
                description: center.description ?? "",
                errors: {},
              });
              setShowEditModal(true);
            }}
            className="flex items-center gap-2 h-10 px-4 rounded-lg bg-primary/15 text-primary text-sm font-semibold hover:bg-primary/25"
          >
            <Pencil size={16} />
            Editar
          </button>
          <button
            onClick={() => setShowReport(true)}
            className="flex items-center gap-2 h-10 px-4 rounded-lg bg-error/15 text-error text-sm font-semibold hover:bg-error/25"
          >
            <AlertTriangle size={16} />
            Reportar
          </button>
          <button
            onClick={() => setShowDonations(true)}
            className="flex items-center gap-2 h-10 px-4 rounded-lg bg-secondary/15 text-secondary text-sm font-semibold hover:bg-secondary/25"
          >
            <Heart size={16} />
            Donaciones
          </button>
        </div>
      </div>

      {/* Donation modal */}
      <DonationModal
        open={showDonations}
        onClose={() => setShowDonations(false)}
      />

      {/* Resource Modal */}
      <ResourceModal
        open={resourceModalOpen}
        resources={resources}
        onAdd={handleAddResource}
        onUpdate={handleUpdateResource}
        editOnOpenIndex={editResourceIndex}
        onClose={() => {
          setResourceModalOpen(false);
          setEditResourceIndex(undefined);
        }}
      />

      {/* Edit modal */}
      {showEditModal && (
        <>
          <div
            className="fixed inset-0 z-[200] bg-black/60"
            onClick={() => setShowEditModal(false)}
          />
          <div className="fixed inset-0 z-[210] flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-surface-container-low border border-outline-variant rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-outline-variant">
                <h3 className="font-heading text-headline-sm text-on-surface">
                  Editar centro
                </h3>
              </div>

              <div className="px-5 py-4 space-y-4">
                {/* Type selector */}
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
                    Tipo
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        EntityType.Shelter,
                        EntityType.Hospital,
                        EntityType.Acopio,
                        EntityType.Vehicle,
                      ] as const
                    ).map((t) => {
                      const cfg = ENTITY_CONFIGS[t];
                      const isSelected = editForm.type === t;
                      return (
                        <button
                          key={t}
                          onClick={() =>
                            setEditForm((prev) => ({
                              ...prev,
                              type: t,
                              errors: { ...prev.errors, type: undefined },
                            }))
                          }
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-none ${
                            isSelected
                              ? "text-white"
                              : "bg-surface-container text-on-surface-variant hover:bg-surface-container-high"
                          }`}
                          style={{
                            backgroundColor: isSelected ? cfg.color : undefined,
                          }}
                        >
                          {cfg.label}
                        </button>
                      );
                    })}
                  </div>
                  {editForm.errors.type && (
                    <p className="text-xs text-error mt-1">
                      {editForm.errors.type}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        phone: e.target.value,
                        errors: { ...prev.errors, phone: undefined },
                      }))
                    }
                    placeholder="+58 412 123 4567"
                    className="w-full px-3 py-2.5 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm"
                  />
                  {editForm.errors.phone && (
                    <p className="text-xs text-error mt-1">
                      {editForm.errors.phone}
                    </p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider mb-1.5">
                    Descripción
                  </label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                        errors: { ...prev.errors, description: undefined },
                      }))
                    }
                    rows={3}
                    placeholder="Breve descripción del centro..."
                    className="w-full px-3 py-2.5 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm resize-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 px-5 py-4 border-t border-outline-variant">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 h-12 rounded-lg bg-surface-container text-on-surface-variant font-semibold text-sm hover:bg-surface-container-high"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    const errors: typeof editForm.errors = {};
                    if (!editForm.type) errors.type = "Seleccioná el tipo.";
                    if (!editForm.phone.trim())
                      errors.phone = "El teléfono es obligatorio.";
                    if (Object.keys(errors).length > 0) {
                      setEditForm((prev) => ({ ...prev, errors }));
                      return;
                    }
                    updateCenter(center.id, {
                      type: editForm.type as EmergencyEntity["type"],
                      phone: editForm.phone.trim(),
                      description: editForm.description.trim(),
                    });
                    setShowEditModal(false);
                  }}
                  className="flex-1 h-12 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90"
                >
                  Guardar cambios
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Report modal */}
      <ReportModal
        open={showReport}
        onClose={() => setShowReport(false)}
        targetType="center"
        targetId={center.id}
        targetName={center.name}
      />
    </>
  );
}
