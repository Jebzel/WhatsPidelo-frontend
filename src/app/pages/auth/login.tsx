import { useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@/app/context/auth-context";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Checkbox } from "@/app/components/ui/checkbox";
import { Lock, Mail, AlertCircle } from "lucide-react";
import { motion } from "motion/react";
import logo1 from "@/imports/logo1.svg";
import { ApiError } from "@/lib/api/client";
import { resolvePostLoginPath } from "@/lib/auth-session";

const LOGIN_ATTEMPTS_KEY = "whatspidelo_login_attempts";
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCK_MS = 30_000;

function getLoginLockRemainingMs(): number {
  const raw = sessionStorage.getItem(LOGIN_ATTEMPTS_KEY);
  if (!raw) return 0;
  try {
    const { lockedUntil } = JSON.parse(raw) as { lockedUntil?: number };
    if (!lockedUntil) return 0;
    return Math.max(0, lockedUntil - Date.now());
  } catch {
    sessionStorage.removeItem(LOGIN_ATTEMPTS_KEY);
    return 0;
  }
}

function recordFailedLogin() {
  const raw = sessionStorage.getItem(LOGIN_ATTEMPTS_KEY);
  let failures = 0;
  if (raw) {
    try {
      failures = Number((JSON.parse(raw) as { failures?: number }).failures) || 0;
    } catch {
      failures = 0;
    }
  }
  failures += 1;
  const payload =
    failures >= MAX_LOGIN_ATTEMPTS
      ? { failures, lockedUntil: Date.now() + LOGIN_LOCK_MS }
      : { failures, lockedUntil: 0 };
  sessionStorage.setItem(LOGIN_ATTEMPTS_KEY, JSON.stringify(payload));
}

function clearLoginAttempts() {
  sessionStorage.removeItem(LOGIN_ATTEMPTS_KEY);
}

function getLoginErrorMessage(err: unknown): string {
  if (!(err instanceof ApiError)) {
    return "Error al iniciar sesión. Intenta de nuevo.";
  }
  if (err.status === 403) {
    return err.message.includes("cuentas de comercio")
      ? err.message
      : "Tu usuario es de comercio, pero la API aún solo permite login staff en POST /login. El backend debe habilitar platform_users (ver handoff P0).";
  }
  return err.message;
}

export default function MerchantLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const lockRemaining = getLoginLockRemainingMs();
    if (lockRemaining > 0) {
      setError(
        `Demasiados intentos. Espera ${Math.ceil(lockRemaining / 1000)} segundos.`,
      );
      return;
    }

    setIsLoading(true);

    try {
      const memberships = await login(email, password, remember);
      clearLoginAttempts();
      navigate(resolvePostLoginPath(memberships));
    } catch (err) {
      recordFailedLogin();
      setError(getLoginErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f5f7] flex items-center justify-center p-4 text-[#2c2c2c]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-3">
            <img src={logo1} alt="Brou" className="h-16" />
          </div>
          <h1 className="text-3xl font-bold mb-2">
            <span className="text-[#1EE200]">Brou</span>
            <span className="text-[#5a5a68]"> | </span>
            <span className="text-[#000943]">Shop</span>
          </h1>
          <p className="text-[#5a5a68] text-sm">Acceso comercio — Brou Shop</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-semibold text-[#2c2c2c] mb-6">
            Iniciar sesión
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#2c2c2c]">
                Correo electrónico
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9ca3af]" />
                <Input
                  id="email"
                  type="email"
                  placeholder="comercio@ejemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 rounded-xl border-0 shadow-none bg-[#f9fafb] focus-visible:ring-0 focus-visible:border-0 text-[#2c2c2c] placeholder:text-[#9ca3af]"
                  required
                  disabled={isLoading}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-[#2c2c2c]">
                Contraseña
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9ca3af]" />
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-12 rounded-xl border-0 shadow-none bg-[#f9fafb] focus-visible:ring-0 focus-visible:border-0 text-[#2c2c2c]"
                  required
                  disabled={isLoading}
                  autoComplete="current-password"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="remember"
                checked={remember}
                onCheckedChange={(v) => setRemember(Boolean(v))}
              />
              <Label htmlFor="remember" className="font-normal text-[#2c2c2c]">
                Recordarme
              </Label>
            </div>

            {error && (
              <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-12 bg-[#000943] hover:bg-[#000943]/90 text-white"
              disabled={isLoading}
            >
              {isLoading ? "Iniciando sesión…" : "Iniciar sesión"}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
