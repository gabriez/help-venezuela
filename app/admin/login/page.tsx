"use client";

import { Eye, EyeOff, Shield } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth/AuthProvider";
import { ROUTES } from "@/lib/constants";
import { useModeration } from "@/lib/moderation/ModerationProvider";

export const dynamic = "force-dynamic";

export default function AdminLoginPage() {
  const { login } = useAuth();
  const { addLogEntry } = useModeration();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!username.trim() || !password.trim()) {
      setError("Completá todos los campos.");
      return;
    }

    const ok = login(username.trim(), password);
    if (ok) {
      addLogEntry(
        "Inicio de sesión",
        `${username.trim()} inició sesión en el panel de moderación`,
      );
      router.replace(ROUTES.admin);
    } else {
      setError("Credenciales incorrectas.");
    }
  };

  return (
    <div className="h-dvh flex items-center justify-center bg-surface p-4">
      <div className="w-full max-w-sm">
        {/* Icon */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-primary/15 flex items-center justify-center">
            <Shield size={32} className="text-primary" />
          </div>
        </div>

        <h1 className="text-center font-heading font-bold text-xl text-on-surface mb-1">
          Acceso restringido
        </h1>
        <p className="text-center text-sm text-on-surface-variant mb-8">
          Ingresá con tus credenciales de moderador
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="username"
              className="block text-sm font-semibold text-on-surface mb-1.5"
            >
              Usuario
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              autoComplete="username"
              className="w-full h-12 px-3 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-semibold text-on-surface mb-1.5"
            >
              Contraseña
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full h-12 pl-3 pr-12 rounded-lg bg-surface-container text-on-surface border border-outline-variant placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-base"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface"
                aria-label={
                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-error text-center">{error}</p>}

          <button
            type="submit"
            className="w-full h-12 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:bg-primary/90"
          >
            Ingresar
          </button>
        </form>
      </div>
    </div>
  );
}
