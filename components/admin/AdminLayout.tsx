"use client";

import {
  Building2,
  Clock,
  Flag,
  HandHeart,
  LogOut,
  Shield,
} from "lucide-react";
import { useState } from "react";
import CentersTab from "@/components/admin/CentersTab";
import HistoryTab from "@/components/admin/HistoryTab";
import ReportsTab from "@/components/admin/ReportsTab";
import RequestsTab from "@/components/admin/RequestsTab";
import { useAuth } from "@/lib/auth/AuthProvider";
import { useModeration } from "@/lib/moderation/ModerationProvider";
import type { AdminTab } from "@/types/admin";

const TABS: { key: AdminTab; label: string; icon: React.ReactNode }[] = [
  { key: "reports", label: "Reportes", icon: <Flag size={18} /> },
  { key: "centers", label: "Centros", icon: <Building2 size={18} /> },
  { key: "requests", label: "Solicitudes", icon: <HandHeart size={18} /> },
  { key: "history", label: "Historial", icon: <Clock size={18} /> },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const { reports } = useModeration();
  const [activeTab, setActiveTab] = useState<AdminTab>("reports");

  const pendingCount = reports.filter((r) => r.status === "pending").length;

  return (
    <div className="h-dvh flex flex-col bg-surface overflow-hidden">
      {/* Header */}
      <header className="min-h-14 px-4 flex items-center justify-between bg-surface-container-low border-b border-outline-variant shrink-0">
        <div className="flex items-center gap-2">
          <Shield size={20} className="text-primary" />
          <h1 className="font-heading font-bold text-base text-on-surface">
            Panel de Moderación
          </h1>
          {pendingCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-error text-on-error text-xs font-bold">
              {pendingCount}
            </span>
          )}
        </div>
        <button
          onClick={() => logout()}
          className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-sm font-semibold text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
        >
          <LogOut size={16} />
          <span className="hidden md:inline">Cerrar sesión</span>
        </button>
      </header>

      {/* Content area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Desktop sidebar navigation */}
        <nav className="hidden md:flex flex-col w-14 shrink-0 bg-surface-container-low border-r border-outline-variant items-center pt-2 gap-1">
          {TABS.map((t) => {
            const isActive = activeTab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className="relative flex items-center justify-center w-10 h-10 rounded-lg text-sm hover:bg-surface-container"
                aria-label={t.label}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full bg-primary" />
                )}
                <span
                  className={
                    isActive ? "text-primary" : "text-on-surface-variant"
                  }
                >
                  {t.icon}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
          {activeTab === "reports" && <ReportsTab />}
          {activeTab === "centers" && <CentersTab />}
          {activeTab === "requests" && <RequestsTab />}
          {activeTab === "history" && <HistoryTab />}
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden flex items-center justify-around h-14 shrink-0 bg-surface-container-low border-t border-outline-variant px-2">
        {TABS.map((t) => {
          const isActive = activeTab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex flex-col items-center justify-center gap-0.5 h-full flex-1 rounded-md text-xs font-semibold ${
                isActive ? "text-primary" : "text-on-surface-variant"
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
