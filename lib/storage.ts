const TOUR_KEY = "refugios-ayuda-ven-tour-done";

export function isTourDone(): boolean {
  if (typeof window === "undefined") return true;
  return localStorage.getItem(TOUR_KEY) === "true";
}

export function markTourDone(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOUR_KEY, "true");
}

export function resetTour(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOUR_KEY);
}
