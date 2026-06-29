"use client";

import { X } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import TypeChips from "@/components/ui/TypeChips";
import type { EmergencyEntity } from "@/types";
import { EntityType } from "@/types";
import type {
  CenterFormProps,
  FormErrors,
  FormState,
} from "@/types/ui/CenterFormTypes";

const CENTER_TYPES: EntityType[] = [
  EntityType.Shelter,
  EntityType.Hospital,
  EntityType.Acopio,
  EntityType.Vehicle,
];

const LocationPicker = dynamic(() => import("@/components/ui/LocationPicker"), {
  ssr: false,
});

const INITIAL_STATE: FormState = {
  name: "",
  type: null,
  coords: null,
  address: "",
  phone: "",
  description: "",
  injuredCount: "",
  availableBeds: "",
  personName: "",
  vehicleModel: "",
  vehicleType: "",
  actionType: "",
};

function validate(state: FormState): FormErrors {
  const errors: FormErrors = {};
  if (state.type !== EntityType.Vehicle && !state.name.trim())
    errors.name = "El nombre es obligatorio.";
  if (!state.type) errors.type = "Seleccioná el tipo.";
  if (!state.coords) errors.coords = "Seleccioná la ubicación en el mapa.";
  if (!state.address.trim()) errors.address = "La dirección es obligatoria.";
  if (!state.phone.trim())
    errors.phone = "Al menos un teléfono es obligatorio.";

  // Validar camas si es hospital o refugio
  if (state.type === "hospital" || state.type === "shelter") {
    if (state.availableBeds && Number(state.availableBeds) < 0)
      errors.availableBeds = "No puede ser negativo.";
    if (state.injuredCount && Number(state.injuredCount) < 0)
      errors.injuredCount = "No puede ser negativo.";
  }

  // Validar campos de vehículo
  if (state.type === EntityType.Vehicle) {
    if (!state.personName.trim())
      errors.personName = "El nombre del responsable es obligatorio.";
    if (!state.vehicleModel.trim())
      errors.vehicleModel = "El modelo del vehículo es obligatorio.";
    if (!state.vehicleType)
      errors.vehicleType = "Seleccioná el tipo de vehículo.";
    if (!state.actionType)
      errors.actionType = "Seleccioná la acción que ofrecés.";
  }

  return errors;
}

function pickFormState(center: EmergencyEntity): FormState {
  return {
    name: center.name,
    type: center.type,
    coords: { lat: center.lat, lng: center.lng },
    address: center.address ?? "",
    phone: center.phone ?? "",
    description: center.description ?? "",
    injuredCount:
      center.injuredCount != null ? String(center.injuredCount) : "",
    availableBeds:
      center.availableBeds != null ? String(center.availableBeds) : "",
    personName: center.personName ?? "",
    vehicleModel: center.vehicleModel ?? "",
    vehicleType: center.vehicleType ?? "",
    actionType: center.actionType ?? "",
  };
}

export default function CenterForm({
  open,
  onClose,
  onSubmit,
  initialCenter,
}: CenterFormProps) {
  const isEditing = !!initialCenter;

  const [form, setForm] = useState<FormState>(() =>
    initialCenter ? pickFormState(initialCenter) : INITIAL_STATE,
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  // Reset form cuando cambia open o initialCenter
  useEffect(() => {
    if (open) {
      setForm(initialCenter ? pickFormState(initialCenter) : INITIAL_STATE);
      setSubmitted(false);
      setErrors({});
    }
  }, [open, initialCenter]);

  const updateField = useCallback(
    <K extends keyof FormState>(key: K, value: FormState[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      if (submitted) {
        setErrors((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }
    },
    [submitted],
  );

  const handleSubmit = () => {
    setSubmitted(true);
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const updated: EmergencyEntity = {
      id: isEditing
        ? (initialCenter?.id ?? crypto.randomUUID())
        : crypto.randomUUID(),
      type: form.type ?? EntityType.Acopio,
      name: form.name.trim(),
      lat: form.coords?.lat ?? 0,
      lng: form.coords?.lng ?? 0,
      address: form.address.trim(),
      phone: form.phone.trim(),
      description: form.description.trim() || undefined,
      timestamp: isEditing ? initialCenter.timestamp : new Date().toISOString(),
      resources: isEditing ? (initialCenter?.resources ?? []) : [],
    };

    // Solo guardar injuredCount / availableBeds si el usuario las llenó
    const showBeds = form.type === "hospital" || form.type === "shelter";
    if (showBeds) {
      if (form.injuredCount) updated.injuredCount = Number(form.injuredCount);
      if (form.availableBeds)
        updated.availableBeds = Number(form.availableBeds);
    }

    // Campos de vehículo
    if (form.type === EntityType.Vehicle) {
      updated.name = form.personName.trim(); // personName como nombre principal
      updated.personName = form.personName.trim();
      updated.vehicleModel = form.vehicleModel.trim();
      updated.vehicleType = form.vehicleType;
      updated.actionType = form.actionType;
    }

    onSubmit(updated);

    if (!isEditing) {
      setForm(INITIAL_STATE);
      setSubmitted(false);
      setErrors({});
    }
  };

  const handleCancel = () => {
    if (!isEditing) {
      setForm(INITIAL_STATE);
      setSubmitted(false);
      setErrors({});
    }
    onClose();
  };

  if (!open) return null;

  const showBeds = form.type === "hospital" || form.type === "shelter";

  return (
    <>
      {/* Backdrop */}
      <button
        type="button"
        className="fixed inset-0 z-[80] bg-black/60"
        onClick={handleCancel}
        onKeyDown={handleCancel}
      />

      {/* Modal */}
      <div className="fixed inset-x-0 bottom-0 md:inset-y-0 md:right-0 z-[90] md:w-[480px] max-h-[95vh] md:max-h-full bg-surface-container-low border-t md:border-l border-outline-variant rounded-t-2xl md:rounded-none flex flex-col overflow-hidden pb-[var(--safe-bottom)]">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2.5 md:px-4 md:py-3 border-b border-outline-variant shrink-0 min-h-0">
          <h2 className="font-heading text-headline-sm text-on-surface">
            {isEditing ? "Editar centro" : "Nuevo centro"}
          </h2>
          <button
            onClick={handleCancel}
            className="inline-flex items-center justify-center w-11 h-11 rounded-md text-on-surface-variant hover:bg-surface-container"
            aria-label="Cerrar formulario"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable form body */}
        <div className="flex-1 overflow-y-auto px-3 py-3 md:px-4 md:py-4 space-y-3 md:space-y-5">
          {/* Name (hidden for vehicles — personName is used instead) */}
          {form.type !== EntityType.Vehicle && (
            <div>
              <label className="block font-sans text-sm font-semibold text-on-surface mb-1.5">
                Nombre del centro <span className="text-error">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Ej: Refugio San Cristóbal"
                className="w-full h-10 md:h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-error">{errors.name}</p>
              )}
            </div>
          )}

          {/* Type */}
          <div>
            <label className="block font-sans text-sm font-semibold text-on-surface mb-1.5">
              Tipo <span className="text-error">*</span>
            </label>
            <TypeChips
              value={form.type}
              onChange={(type) => updateField("type", type)}
              options={CENTER_TYPES}
            />
            {errors.type && (
              <p className="mt-1 text-xs text-error">{errors.type}</p>
            )}
          </div>

          {/* Location */}
          <LocationPicker
            value={form.coords}
            onChange={(coords) => updateField("coords", coords)}
            onAddressFound={(addr) => {
              updateField("address", addr);
              setErrors((prev) => {
                const next = { ...prev };
                delete next.address;
                return next;
              });
            }}
          />
          {errors.coords && (
            <p className="text-xs text-error">{errors.coords}</p>
          )}

          {/* Address */}
          <div>
            <label className="block font-sans text-sm font-semibold text-on-surface mb-1.5">
              Dirección <span className="text-error">*</span>
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
              placeholder="Ej: Calle 5, Urb. Santa Rosa"
              className="w-full h-10 md:h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
            />
            {errors.address && (
              <p className="mt-1 text-xs text-error">{errors.address}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="block font-sans text-sm font-semibold text-on-surface mb-1.5">
              Teléfono de emergencia <span className="text-error">*</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={form.phone}
              onChange={(e) =>
                updateField("phone", e.target.value.replace(/\D/g, ""))
              }
              placeholder="Ej: 584125550101"
              className="w-full h-10 md:h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
              style={{ WebkitAppearance: "none", MozAppearance: "textfield" }}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-error">{errors.phone}</p>
            )}
          </div>

          {form.type === EntityType.Vehicle && (
            <>
              {/* Vehicle - Person name */}
              <div>
                <label className="block font-sans text-sm font-semibold text-on-surface mb-1.5">
                  Nombre del responsable <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={form.personName}
                  onChange={(e) => updateField("personName", e.target.value)}
                  placeholder="Ej: María Pérez"
                  className="w-full h-10 md:h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
                />
                {errors.personName && (
                  <p className="mt-1 text-xs text-error">{errors.personName}</p>
                )}
              </div>

              {/* Vehicle - Model */}
              <div>
                <label className="block font-sans text-sm font-semibold text-on-surface mb-1.5">
                  Modelo del vehículo <span className="text-error">*</span>
                </label>
                <input
                  type="text"
                  value={form.vehicleModel}
                  onChange={(e) => updateField("vehicleModel", e.target.value)}
                  placeholder="Ej: Toyota Hilux 2015, Bus Yutong"
                  className="w-full h-10 md:h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
                />
                {errors.vehicleModel && (
                  <p className="mt-1 text-xs text-error">
                    {errors.vehicleModel}
                  </p>
                )}
              </div>

              {/* Vehicle type select */}
              <div>
                <label className="block font-sans text-sm font-semibold text-on-surface mb-1.5">
                  Tipo de vehículo <span className="text-error">*</span>
                </label>
                <select
                  value={form.vehicleType}
                  onChange={(e) => updateField("vehicleType", e.target.value)}
                  className="w-full h-10 md:h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
                >
                  <option value="">Seleccioná un tipo...</option>
                  <option value="particular">Vehículo particular</option>
                  <option value="bus">Bus</option>
                  <option value="camion">Camión</option>
                </select>
                {errors.vehicleType && (
                  <p className="mt-1 text-xs text-error">
                    {errors.vehicleType}
                  </p>
                )}
              </div>

              {/* Action type select */}
              <div>
                <label className="block font-sans text-sm font-semibold text-on-surface mb-1.5">
                  Acción que ofrecés <span className="text-error">*</span>
                </label>
                <select
                  value={form.actionType}
                  onChange={(e) => updateField("actionType", e.target.value)}
                  className="w-full h-10 md:h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
                >
                  <option value="">Seleccioná una acción...</option>
                  <option value="transporte-afectado">
                    Transporte a lugar afectado
                  </option>
                  <option value="transporte-medico">
                    Transporte a unidades médicas
                  </option>
                  <option value="transporte-insumos">
                    Transporte de insumos
                  </option>
                  <option value="movilizacion-personal">
                    Movilización de personal
                  </option>
                </select>
                {errors.actionType && (
                  <p className="mt-1 text-xs text-error">{errors.actionType}</p>
                )}
              </div>
            </>
          )}

          {/* Description */}
          <div>
            <label className="block font-sans text-sm font-semibold text-on-surface mb-1.5">
              Descripción{" "}
              <span className="text-on-surface-variant text-xs">
                (opcional)
              </span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Ej: Refugio habilitado en iglesia local. Capacidad: 80 personas."
              rows={2}
              className="w-full px-3 py-2.5 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base resize-none"
            />
          </div>

          {/* Bed fields (only for hospital / shelter) */}
          {showBeds && (
            <>
              <hr className="border-outline-variant" />
              <p className="font-heading text-title-sm text-on-surface">
                Estado de camas
              </p>

              <div className="grid grid-cols-2 gap-3">
                {/* Injured / Occupied */}
                <div>
                  <label className="block font-sans text-sm font-semibold text-on-surface mb-1.5">
                    {form.type === "hospital"
                      ? "Heridos atendidos"
                      : "Camas ocupadas"}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.injuredCount}
                    onChange={(e) =>
                      updateField("injuredCount", e.target.value)
                    }
                    placeholder="0"
                    className="w-full h-10 md:h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
                  />
                  {errors.injuredCount && (
                    <p className="mt-1 text-xs text-error">
                      {errors.injuredCount}
                    </p>
                  )}
                </div>

                {/* Available beds */}
                <div>
                  <label className="block font-sans text-sm font-semibold text-on-surface mb-1.5">
                    Puestos disponibles
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.availableBeds}
                    onChange={(e) =>
                      updateField("availableBeds", e.target.value)
                    }
                    placeholder="0"
                    className="w-full h-10 md:h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
                  />
                  {errors.availableBeds && (
                    <p className="mt-1 text-xs text-error">
                      {errors.availableBeds}
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center gap-3 px-3 py-2.5 md:px-4 md:py-3 border-t border-outline-variant shrink-0">
          <button
            onClick={handleCancel}
            className="flex-1 h-10 md:h-12 rounded-lg border-2 border-outline-variant text-on-surface font-semibold text-sm hover:bg-surface-container"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 h-10 md:h-12 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90"
          >
            {isEditing ? "Guardar cambios" : "Publicar centro"}
          </button>
        </div>
      </div>
    </>
  );
}
