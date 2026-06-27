"use client";

import { X } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import TypeChips from "@/components/ui/TypeChips";
import type { HelpRequest } from "@/types";
import { EntityType } from "@/types";

const LocationPicker = dynamic(() => import("@/components/ui/LocationPicker"), {
  ssr: false,
});

interface HelpRequestFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (request: HelpRequest) => void;
}

const HELP_REQUEST_TYPES = [
  EntityType.Food,
  EntityType.Water,
  EntityType.Meds,
  EntityType.Rescue,
  EntityType.Personnel,
];

interface FormState {
  type: EntityType | null;
  title: string;
  description: string;
  coords: { lat: number; lng: number } | null;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const INITIAL_STATE: FormState = {
  type: null,
  title: "",
  description: "",
  coords: null,
};

function validate(state: FormState): FormErrors {
  const errors: FormErrors = {};
  if (!state.type) errors.type = "Seleccioná el tipo de ayuda.";
  if (!state.title.trim()) errors.title = "Agregá un título.";
  if (!state.coords) errors.coords = "Seleccioná la ubicación.";
  return errors;
}

export default function HelpRequestForm({
  open,
  onClose,
  onSubmit,
}: HelpRequestFormProps) {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [errors, setErrors] = useState<FormErrors>({});

  const update = useCallback(
    <K extends keyof FormState>(key: K, value: FormState[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => {
        if (prev[key]) {
          const next = { ...prev };
          delete next[key];
          return next;
        }
        return prev;
      });
    },
    [],
  );

  const handleSubmit = useCallback(() => {
    const errs = validate(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const request: HelpRequest = {
      id: crypto.randomUUID(),
      type: form.type!,
      title: form.title.trim(),
      description: form.description.trim(),
      lat: form.coords!.lat,
      lng: form.coords!.lng,
      timestamp: new Date().toISOString(),
    };

    onSubmit(request);
    setForm(INITIAL_STATE);
    setErrors({});
  }, [form, onSubmit]);

  const handleClose = useCallback(() => {
    setForm(INITIAL_STATE);
    setErrors({});
    onClose();
  }, [onClose]);

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[190] bg-black/60"
        onClick={handleClose}
      />

      {/* Modal centrado */}
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
        <div className="w-full max-w-[420px] max-h-[90vh] bg-surface-container-low border border-outline-variant rounded-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant shrink-0">
            <h2 className="font-heading text-headline-sm text-on-surface">
              Pedir ayuda
            </h2>
            <button
              onClick={handleClose}
              className="inline-flex items-center justify-center w-10 h-10 rounded-md text-on-surface-variant hover:bg-surface-container"
              aria-label="Cerrar"
            >
              <X size={20} />
            </button>
          </div>

          {/* Scrollable body */}
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
            {/* Type */}
            <div>
              <label className="block font-sans text-sm font-semibold text-on-surface mb-2">
                Tipo de ayuda <span className="text-error">*</span>
              </label>
              <TypeChips
                value={form.type}
                onChange={(t) => update("type", t)}
                options={HELP_REQUEST_TYPES}
              />
              {errors.type && (
                <p className="text-xs text-error mt-1">{errors.type}</p>
              )}
            </div>

            {/* Title */}
            <div>
              <label className="block font-sans text-sm font-semibold text-on-surface mb-1.5">
                Título <span className="text-error">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                placeholder="Ej: Familia necesita comida urgente"
                className="w-full h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
              />
              {errors.title && (
                <p className="text-xs text-error mt-1">{errors.title}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block font-sans text-sm font-semibold text-on-surface mb-1.5">
                Descripción
              </label>
              <textarea
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="Contá más detalles sobre la situación..."
                rows={3}
                className="w-full px-3 py-2.5 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base resize-none"
              />
            </div>

            {/* Location */}
            <LocationPicker
              value={form.coords}
              onChange={(c) => update("coords", c)}
            />
            {errors.coords && (
              <p className="text-xs text-error">{errors.coords}</p>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center gap-3 px-5 py-4 border-t border-outline-variant shrink-0">
            <button
              onClick={handleClose}
              className="flex-1 h-12 rounded-lg bg-surface-container text-on-surface-variant font-semibold text-sm hover:bg-surface-container-high"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              className="flex-1 h-12 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90"
            >
              Publicar
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
