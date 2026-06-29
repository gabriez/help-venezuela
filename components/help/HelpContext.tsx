"use client";

import type { ReactNode } from "react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { HelpContextValue } from "@/types";

const HelpContext = createContext<HelpContextValue | null>(null);

export function HelpProvider({ children }: { children: ReactNode }) {
  const [currentTarget, setCurrentTarget] = useState<string | null>(null);
  const [isTourActive, setTourActive] = useState(false);

  // Force-open registry: element name → setter
  const [forceCallbacks, setForceCallbacks] = useState<
    Record<string, (force: boolean) => void>
  >({});

  const onForceOpen = useCallback(
    (element: string, callback: (force: boolean) => void) => {
      setForceCallbacks((prev) => ({ ...prev, [element]: callback }));
      return () => {
        setForceCallbacks((prev) => {
          const next = { ...prev };
          delete next[element];
          return next;
        });
      };
    },
    [],
  );

  const value = useMemo(
    () => ({
      currentTarget,
      isTourActive,
      setCurrentTarget,
      setTourActive,
      onForceOpen,
    }),
    [currentTarget, isTourActive, onForceOpen],
  );

  return <HelpContext.Provider value={value}>{children}</HelpContext.Provider>;
}

export function useHelp(): HelpContextValue {
  const ctx = useContext(HelpContext);
  if (!ctx) {
    throw new Error("useHelp must be used within <HelpProvider>");
  }
  return ctx;
}
