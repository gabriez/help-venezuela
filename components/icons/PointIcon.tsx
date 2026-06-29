"use client";

/* ─── SVG path data per point type ──────────────────────────── */

const ICON_PATHS: Record<string, string> = {
  building: "M17.5 21V7.5L12 3L6.5 7.5V21H3V21H10V15H14V21H21V21H17.5Z",
  hospital: "M12 3L3 8V21H9V14H15V21H21V8L12 3ZM9 21H15M12 7V11M10 9H14",
  package:
    "M3 9L12 3L21 9V19L12 24L3 19V9ZM12 3V12M3 9L12 12M21 9L12 12M7 11.5V16.5L12 19",
  alert: "M12 2L1 21H23L12 2ZM12 9V15M12 17V19",
  utensils:
    "M3 3V9C3 10.67 4.33 12 6 12V21H9V12C10.67 12 12 10.67 12 9V3H10V9H8.5V3H7V9H5.5V3H3ZM17 3H15V13H17V21H19V13H21V3H19",
  droplet:
    "M12 3C12 3 5 11.3 5 16.5C5 19 7.5 22 12 22C16.5 22 19 19 19 16.5C19 11.3 12 3 12 3ZM12 19.5C10.07 19.5 8.5 18.2 8.5 16.5C8.5 14.5 10.5 11.8 12 10C13.5 11.8 15.5 14.5 15.5 16.5C15.5 18.2 13.93 19.5 12 19.5Z",
  pill: "M15.46 3.05001C13.79 3.05001 12.12 3.66001 10.83 4.95001L4.95002 10.83C2.38002 13.41 2.38002 17.56 4.95002 20.13C6.24002 21.42 7.93002 22.06 9.62002 22.06C11.31 22.06 13 21.42 14.29 20.13L20.17 14.25C22.74 11.67 22.74 7.53001 20.17 4.95001C18.88 3.66001 17.17 3.05001 15.46 3.05001ZM15.46 5.06001C16.62 5.06001 17.78 5.53001 18.67 6.46001C20.44 8.23001 20.44 11.1 18.67 12.88L18.6 12.95L11.05 5.40001L11.12 5.33001C12.01 4.47001 13.09 5.06001 15.46 5.06001Z",
};

/* ─── PointIcon component ──────────────────────────────────── */

interface PointIconProps {
  icon: string;
}

export default function PointIcon({ icon }: PointIconProps) {
  const path = ICON_PATHS[icon] || ICON_PATHS.building;
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d={path} />
    </svg>
  );
}
