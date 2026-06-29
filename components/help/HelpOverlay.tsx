"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CalloutPosition, TourStep } from "@/types";
import CalloutCard from "./CalloutCard";
import { useHelp } from "./HelpContext";
import LegendPanel from "./LegendPanel";

/* ─── Tour content ─────────────────────────────────────────── */
const TOUR_STEPS: TourStep[] = [
  {
    targetSelector: "filters",
    text: "Abrí este panel para filtrar los puntos del mapa por tipo",
  },
  {
    targetSelector: "supplies",
    text: "Consultá los centros que necesitan suministros específicos",
  },
  {
    targetSelector: "sidebar",
    text: "Activá o desactivá tipos de punto: refugios, hospitales, rescates y más",
  },
  {
    targetSelector: "map",
    text: "Explorá el mapa para encontrar centros de ayuda y solicitudes activas",
  },
  {
    targetSelector: "fab",
    text: "Agregá un nuevo centro o solicitá ayuda rápidamente",
  },
];

/* ─── Positioning constants & helper ──────────────────────── */
const CARD_WIDTH = 260;
const CARD_MARGIN = 12;
const VIEWPORT_PAD = 8;

function calculateCallout(
  rect: DOMRect,
  viewportW: number,
  viewportH: number,
): CalloutPosition {
  const isTop = rect.top < viewportH * 0.3;
  const isBottom = rect.bottom > viewportH * 0.7;
  const isLeft = rect.left < viewportW * 0.5;

  let top: number;
  let left: number;
  let arrowDirection: CalloutPosition["arrowDirection"];

  if (isTop) {
    top = rect.bottom + CARD_MARGIN;
    left = rect.left + rect.width / 2;
    arrowDirection = "top";
  } else if (isBottom) {
    top = rect.top - CARD_MARGIN;
    left = rect.left + rect.width / 2;
    arrowDirection = "bottom";
  } else if (isLeft) {
    top = rect.top + rect.height / 2;
    left = rect.right + CARD_MARGIN;
    arrowDirection = "left";
  } else {
    top = rect.top + rect.height / 2;
    left = rect.left - CARD_MARGIN;
    arrowDirection = "right";
  }

  /* Clamp horizontally */
  const halfCard = CARD_WIDTH / 2;
  if (arrowDirection === "top" || arrowDirection === "bottom") {
    left = Math.max(
      halfCard + VIEWPORT_PAD,
      Math.min(viewportW - halfCard - VIEWPORT_PAD, left),
    );
  }
  if (arrowDirection === "left") {
    left = Math.min(viewportW - CARD_WIDTH - VIEWPORT_PAD, left);
    left = Math.max(VIEWPORT_PAD, left);
  }
  if (arrowDirection === "right") {
    left = Math.max(CARD_WIDTH + VIEWPORT_PAD, left);
    left = Math.min(viewportW - VIEWPORT_PAD, left);
  }

  /* Clamp vertically */
  const CARD_HEIGHT = 100;
  if (arrowDirection === "left" || arrowDirection === "right") {
    top = Math.max(
      CARD_HEIGHT / 2 + VIEWPORT_PAD,
      Math.min(viewportH - CARD_HEIGHT / 2 - VIEWPORT_PAD, top),
    );
  }
  if (arrowDirection === "top") {
    top = Math.min(viewportH - CARD_HEIGHT - VIEWPORT_PAD, top);
    top = Math.max(VIEWPORT_PAD, top);
  }
  if (arrowDirection === "bottom") {
    top = Math.max(CARD_HEIGHT + VIEWPORT_PAD, top);
    top = Math.min(viewportH - VIEWPORT_PAD, top);
  }

  return { top, left, arrowDirection };
}

/* ─── HelpOverlay ──────────────────────────────────────────── */
import type { HelpOverlayProps } from "@/types";

export default function HelpOverlay({ onClose }: HelpOverlayProps) {
  const { setCurrentTarget, setTourActive } = useHelp();

  const [positions, setPositions] = useState<Record<number, CalloutPosition>>(
    {},
  );
  const [currentStep, setCurrentStep] = useState(0);
  const [showLegend, setShowLegend] = useState(false);

  /* ── Recalculate all positions ─────────────────────────────── */
  const recalculate = useCallback(() => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const next: Record<number, CalloutPosition> = {};
    for (let i = 0; i < TOUR_STEPS.length; i++) {
      const el = document.querySelector(
        `[data-tour="${TOUR_STEPS[i].targetSelector}"]`,
      );
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      next[i] = calculateCallout(rect, vw, vh);
    }
    setPositions(next);
  }, []);

  /* ── Recalculate one step (when the step changes) ──────────── */
  const recalculateOne = useCallback((index: number) => {
    const step = TOUR_STEPS[index];
    if (!step) return;
    const el = document.querySelector(`[data-tour="${step.targetSelector}"]`);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const pos = calculateCallout(rect, window.innerWidth, window.innerHeight);
    setPositions((prev) => ({ ...prev, [index]: pos }));
  }, []);

  useLayoutEffect(() => {
    recalculate();
    window.addEventListener("resize", recalculate);
    window.addEventListener("scroll", recalculate, { passive: true });
    return () => {
      window.removeEventListener("resize", recalculate);
      window.removeEventListener("scroll", recalculate);
    };
  }, [recalculate]);

  /* ── Context broadcast ─────────────────────────────────────── */
  const prevTargetRef = useRef<string | null>(null);

  // Broadcast current target to context
  useEffect(() => {
    if (showLegend) {
      setCurrentTarget(null);
      prevTargetRef.current = null;
      return;
    }
    const target = positions[currentStep]
      ? TOUR_STEPS[currentStep].targetSelector
      : null;
    if (target !== prevTargetRef.current) {
      prevTargetRef.current = target;
      setCurrentTarget(target);
    }
  }, [currentStep, positions, showLegend, setCurrentTarget]);

  // Broadcast tour active on mount/unmount
  useEffect(() => {
    setTourActive(true);
    return () => setTourActive(false);
  }, [setTourActive]);

  /* ── Recalc on step change ─────────────────────────────────── */
  useEffect(() => {
    recalculateOne(currentStep);
  }, [currentStep, recalculateOne]);

  /* ── Visible steps (skip hidden) ───────────────────────────── */
  const visibleCount = Object.keys(positions).length;
  const isLegendStep =
    showLegend || (visibleCount > 0 && currentStep >= TOUR_STEPS.length);

  const visibleStepsSorted = useMemo(
    () =>
      Object.keys(positions)
        .map(Number)
        .sort((a, b) => a - b),
    [positions],
  );

  const findNextVisible = useCallback(
    (fromIndex: number, direction: 1 | -1): number | null => {
      const ordered =
        direction === 1
          ? visibleStepsSorted
          : [...visibleStepsSorted].reverse();
      const start = ordered.indexOf(fromIndex);
      if (start === -1) return null;
      const candidates = ordered.slice(start + 1);
      return candidates.length > 0 ? candidates[0] : null;
    },
    [visibleStepsSorted],
  );

  /* ── Navigation ────────────────────────────────────────────── */
  const goNext = useCallback(() => {
    const next = findNextVisible(currentStep, 1);
    if (next !== null) {
      setCurrentStep(next);
    } else {
      setShowLegend(true);
    }
  }, [currentStep, findNextVisible]);

  const goPrev = useCallback(() => {
    const prev = findNextVisible(currentStep, -1);
    if (prev !== null) setCurrentStep(prev);
  }, [currentStep, findNextVisible]);

  /* ── Keyboard shortcuts ────────────────────────────────────── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (isLegendStep) {
        if (e.key === "Escape") onClose();
        return;
      }
      switch (e.key) {
        case "Escape": {
          const prev = findNextVisible(currentStep, -1);
          if (prev !== null) setCurrentStep(prev);
          else onClose();
          break;
        }
        case "ArrowRight":
        case "ArrowDown":
        case "Enter":
          goNext();
          break;
        case "ArrowLeft":
        case "ArrowUp":
          goPrev();
          break;
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [currentStep, isLegendStep, onClose, goNext, goPrev, findNextVisible]);

  /* ── Prevent body scroll ───────────────────────────────────── */
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  /* ── Highlight target element ──────────────────────────────── */
  useEffect(() => {
    if (isLegendStep || !positions[currentStep]) return;

    const el = document.querySelector(
      `[data-tour="${TOUR_STEPS[currentStep].targetSelector}"]`,
    );
    if (!el) return;
    el.classList.add("tour-target-active");
    return () => el.classList.remove("tour-target-active");
  }, [currentStep, positions, isLegendStep]);

  /* ── Render ────────────────────────────────────────────────── */
  if (visibleCount === 0) return null;

  const currentVisIdx = visibleStepsSorted.indexOf(currentStep);

  if (isLegendStep) {
    return (
      <>
        <OverlayBackdrop onClose={onClose} />
        <LegendPanel onClose={onClose} />
        <HighlightStyle />
      </>
    );
  }

  const pos = positions[currentStep];
  const step = TOUR_STEPS[currentStep];

  return (
    <>
      <OverlayBackdrop onClose={onClose} />
      <CalloutCard
        step={step}
        position={pos}
        stepIndex={currentVisIdx}
        totalVisible={visibleStepsSorted.length}
        hasPrev={currentVisIdx > 0}
        onPrev={goPrev}
        onNext={goNext}
      />
      <HighlightStyle />
    </>
  );
}

/* ─── Sub-components ════════════════════════════════════════ */

function OverlayBackdrop({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[200] bg-black/60" onClick={onClose} />
  );
}

function HighlightStyle() {
  return (
    <style jsx global>{`
			@keyframes tour-pulse {
				0%,
				100% {
					box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.35);
				}
				50% {
					box-shadow: 0 0 0 9px rgba(249, 115, 22, 0.6);
				}
			}
			.tour-target-active {
				animation: tour-pulse 1.6s ease-in-out infinite;
				border-radius: 6px;
				position: relative;
				z-index: 220;
			}
		`}</style>
  );
}
