"use client";

import { Loader2, MapPin, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { type GeocodeResult, searchLocation } from "@/lib/geocode";

interface LocationSearchProps {
  onSelect: (result: GeocodeResult) => void;
  /** Optional: if provided and onSelect fires, also reverse-geocode to get an address */
  onAddressFound?: (address: string) => void;
  placeholder?: string;
}

const DEBOUNCE_MS = 400;

export default function LocationSearch({
  onSelect,
  onAddressFound,
  placeholder = "Buscar lugar…",
}: LocationSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeocodeResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);
  const abortRef = useRef<AbortController>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // ── Debounced search ──────────────────────────────────────────────
  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) {
      setResults([]);
      setOpen(false);
      setError(null);
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (abortRef.current) abortRef.current.abort();

    debounceRef.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setError(null);

      try {
        const data = await searchLocation(q, controller.signal);
        if (controller.signal.aborted) return;
        setResults(data);
        setOpen(data.length > 0);
        setSelectedIndex(-1);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError("Error al buscar. Intentalo de nuevo.");
        setResults([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (abortRef.current) abortRef.current.abort();
    };
  }, [query]);

  // ── Close dropdown on outside click ───────────────────────────────
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ── Keyboard navigation ──────────────────────────────────────────
  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Enter" && selectedIndex >= 0) {
      e.preventDefault();
      handleSelect(results[selectedIndex]!);
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  }

  // ── Selection handler ─────────────────────────────────────────────
  function handleSelect(result: GeocodeResult) {
    setQuery(result.displayName.split(",")[0]!);
    setOpen(false);
    onSelect(result);

    if (onAddressFound) {
      onAddressFound(result.displayName);
    }
  }

  // ── Render ────────────────────────────────────────────────────────
  return (
    <div ref={containerRef} className="relative">
      {/* Search input */}
      <div className="relative">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none"
        />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (results.length > 0) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full h-10 md:h-12 pl-9 pr-10 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
          aria-label="Buscar lugar"
          autoComplete="off"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
        />
        {loading && (
          <Loader2
            size={16}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant animate-spin"
          />
        )}
      </div>

      {/* Error */}
      {error && !open && <p className="mt-1 text-xs text-error">{error}</p>}

      {/* Dropdown */}
      {open && results.length > 0 && (
        <ul
          className="absolute z-[1100] mt-1 w-full bg-surface-container-high border border-outline-variant rounded-lg shadow-lg overflow-hidden max-h-[260px] overflow-y-auto"
          role="listbox"
        >
          {results.map((result, i) => (
            <li
              key={`${result.lat}-${result.lng}-${i}`}
              role="option"
              aria-selected={i === selectedIndex}
              onMouseEnter={() => setSelectedIndex(i)}
              onMouseDown={() => handleSelect(result)}
              className={`flex items-start gap-3 px-3 py-2.5 cursor-pointer text-sm transition-colors ${
                i === selectedIndex
                  ? "bg-primary-container text-on-primary-container"
                  : "text-on-surface hover:bg-surface-container"
              }`}
            >
              <MapPin
                size={14}
                className="mt-0.5 shrink-0 text-on-surface-variant"
              />
              <span className="line-clamp-2">{result.displayName}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
