/* ─── Help / Tour Overlay ──────────────────────────────────── */

export interface TourStep {
  targetSelector: string;
  text: string;
}

export interface CalloutPosition {
  top: number;
  left: number;
  arrowDirection: "top" | "bottom" | "left" | "right";
}

export interface HelpContextValue {
  /** Which element the tour is currently pointing at (targetSelector) */
  currentTarget: string | null;
  /** Whether the help tour overlay is open */
  isTourActive: boolean;
  /** Called by HelpOverlay when the active step changes */
  setCurrentTarget: (target: string | null) => void;
  /** Called by HelpOverlay on mount/unmount */
  setTourActive: (active: boolean) => void;
  /** Register a callback to force-open a UI element by name */
  onForceOpen: (
    element: string,
    callback: (force: boolean) => void,
  ) => () => void;
}

/* ─── Component Props ──────────────────────────────────────── */

export interface CalloutCardProps {
  step: TourStep;
  position: CalloutPosition;
  stepIndex: number;
  totalVisible: number;
  hasPrev: boolean;
  onPrev: () => void;
  onNext: () => void;
}

export interface HelpOverlayProps {
  onClose: () => void;
}

export interface HelpButtonProps {
  onClick: () => void;
}

export interface LegendPanelProps {
  onClose: () => void;
}
