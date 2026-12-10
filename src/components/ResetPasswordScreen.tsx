import React, { useState, useEffect } from "react";
import { getApiUrl } from "../data/api";

interface ResetPasswordScreenProps {
  token: string;
  onComplete: () => void;
  onCancel: () => void;
}

export const ResetPasswordScreen: React.FC<ResetPasswordScreenProps> = ({
  token,
  onComplete,
  onCancel,
}) => {
  const [isValidating, setIsValidating] = useState(true);
  const [isValidToken, setIsValidToken] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [validationError, setValidationError] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  // 1. VALIDAR TOKEN AL CARGAR LA PÁGINA
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    const verifyToken = async () => {
      setIsValidating(true);
      setValidationError("");

      try {
        const res = await fetch(`${getApiUrl()}/api/auth/verify-reset-token/${encodeURIComponent(token)}`, {
          signal: controller.signal,
        });
        const rawText = await res.text();
        let data: any = {};
        try {
          data = rawText ? JSON.parse(rawText) : {};
        } catch {
          data = { error: "El servidor está iniciando. Recarga la página en unos segundos." };
        }

        if (res.ok && data.valid) {
          setIsValidToken(true);
          setUserEmail(data.email || "");
        } else {
          setIsValidToken(false);
          setValidationError(
            data.error ||
              "El enlace de recuperación es inválido o ha expirado. Por favor solicita uno nuevo."
          );
        }
      } catch (err: any) {
        if (err?.name === "AbortError") {
          setIsValidToken(false);
          setValidationError("El servidor tardó demasiado en responder. Recarga la página para intentar de nuevo.");
        } else {
          console.error("Error al validar token:", err);
          setIsValidToken(false);
          setValidationError(
            "No se pudo conectar con el servidor para validar el enlace de recuperación."
          );
        }
      } finally {
        clearTimeout(timer);
        setIsValidating(false);
      }
    };

    if (token) {
      verifyToken();
    } else {
      clearTimeout(timer);
      setIsValidating(false);
      setIsValidToken(false);
      setValidationError("No se proporcionó ningún enlace de recuperación válido.");
    }

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [token]);

  // 2. ENVIAR NUEVA CONTRASEÑA
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");

    if (!newPassword || !confirmPassword) {
      setSubmitError("Por favor completa ambos campos de contraseña.");
      return;
    }

    if (newPassword.length < 4) {
      setSubmitError("La nueva contraseña debe tener al menos 4 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setSubmitError("Las contraseñas no coinciden. Por favor verifícalas.");
      return;
    }

    setIsSubmitting(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch(`${getApiUrl()}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          newPassword,
        }),
        signal: controller.signal,
      });

      const rawText = await res.text();
      let data: any = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = { error: "El servidor devolvió una respuesta inválida. Intenta de nuevo." };
      }

      if (!res.ok) {
        throw new Error(data.error || "No se pudo actualizar la contraseña.");
      }

      setIsSuccess(true);
    } catch (err: any) {
      console.error("Error al actualizar contraseña:", err);
      setSubmitError(
        err?.name === "AbortError"
          ? "El servidor tardó demasiado en responder. Intenta de nuevo."
          : err.message || "Ocurrió un error al actualizar la contraseña."
      );
    } finally {
      clearTimeout(timer);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden selection:bg-secondary-container selection:text-on-secondary-container">
      {/* Decorative ambient glowing orbs */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-secondary-container/60 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-sky-400/25 blur-3xl pointer-events-none" />

      {/* Main card */}
      <div className="relative z-10 w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-xl border border-outline-variant/30 flex flex-col animate-fade-in">
        {/* Brand header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white shadow-md border-2 border-secondary-container/80 flex items-center justify-center mb-3 p-1 overflow-hidden">
            <img
              alt="Logo Mi Spa Holístico"
              className="w-full h-full object-cover rounded-full"
              src="/logo.jpg"
            />
          </div>
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold mb-1">
            Seguridad &amp; Acceso
          </span>
          <h1 className="text-2xl font-bold font-['Playfair_Display'] text-primary tracking-tight">
            Restablecer Contraseña
          </h1>
        </div>

        {/* ESTADO 1: VALIDANDO TOKEN */}
        {isValidating && (
          <div className="py-12 flex flex-col items-center justify-center text-center gap-3">
            <span className="material-symbols-outlined animate-spin text-4xl text-primary">
              progress_activity
            </span>
            <p className="text-sm font-semibold text-primary">
              Verificando la validez del enlace...
            </p>
            <p className="text-xs text-on-surface-variant">
              Comprobando que el token sea seguro y no haya expirado.
            </p>
          </div>
        )}

        {/* ESTADO 2: TOKEN INVÁLIDO O EXPIRADO */}
        {!isValidating && !isValidToken && (
          <div className="flex flex-col items-center text-center gap-4 py-4">
            <div className="w-16 h-16 rounded-full bg-error-container text-on-error-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[32px]">link_off</span>
            </div>
            <div>
              <h2 className="text-base font-bold text-error">Enlace no válido o expirado</h2>
              <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                {validationError}
              </p>
            </div>
            <div className="w-full pt-2 flex flex-col gap-2">
              <button
                onClick={onCancel}
                className="w-full h-11 rounded-full bg-primary text-white font-label-md text-sm font-bold shadow-xs hover:bg-primary/90 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[18px]">lock_reset</span>
                <span>Solicitar Nuevo Enlace</span>
              </button>
              <button
                onClick={onCancel}
                className="w-full h-10 rounded-full bg-surface-container text-on-surface font-label-md text-xs font-semibold hover:bg-surface-variant transition-all cursor-pointer"
              >
                Volver a Iniciar Sesión
              </button>
            </div>
          </div>
        )}

        {/* ESTADO 3: ÉXITO AL CAMBIAR CONTRASEÑA */}
        {!isValidating && isValidToken && isSuccess && (
          <div className="flex flex-col items-center text-center gap-4 py-4 animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-secondary text-white flex items-center justify-center shadow-md">
              <span className="material-symbols-outlined text-[34px]">check_circle</span>
            </div>
            <div>
              <h2 className="text-lg font-bold text-primary">¡Contraseña Actualizada!</h2>
              <p className="text-xs text-on-surface-variant mt-1.5 leading-relaxed">
                Tu nueva clave ha sido encriptada y guardada exitosamente. El token temporal fue invalidado y ya puedes acceder a tu cuenta.
              </p>
            </div>
            <button
              onClick={onComplete}
              className="w-full h-12 rounded-full bg-secondary text-white font-label-md text-sm font-bold shadow-md hover:bg-secondary/90 transition-all cursor-pointer flex items-center justify-center gap-2 mt-2"
            >
              <span className="material-symbols-outlined text-[20px]">login</span>
              <span>Iniciar Sesión Ahora</span>
            </button>
          </div>
        )}

        {/* ESTADO 4: FORMULARIO DE NUEVA CONTRASEÑA */}
        {!isValidating && isValidToken && !isSuccess && (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {userEmail && (
              <div className="p-3 rounded-2xl bg-secondary-container/40 border border-secondary-container/60 flex items-center gap-2.5 text-xs text-on-secondary-container">
                <span className="material-symbols-outlined text-[18px] text-primary shrink-0">
                  account_circle
                </span>
                <span className="truncate">
                  Restableciendo contraseña para: <strong className="font-bold">{userEmail}</strong>
                </span>
              </div>
            )}

            {submitError && (
              <div className="p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-xs flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
                <span>{submitError}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="new-password"
                className="block font-label-sm text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold"
              >
                Nueva Contraseña *
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                  lock
                </span>
                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Mínimo 4 caracteres"
                  required
                  autoFocus
                  className="w-full h-11 pl-10 pr-11 rounded-xl bg-surface-container-low text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-on-surface-variant hover:text-primary cursor-pointer p-0.5"
                >
                  <span className="material-symbols-outlined text-[19px]">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="confirm-password"
                className="block font-label-sm text-xs uppercase tracking-wider text-on-surface-variant mb-1 font-semibold"
              >
                Confirmar Nueva Contraseña *
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                  lock_clock
                </span>
                <input
                  id="confirm-password"
                  type={showPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repite tu nueva contraseña"
                  required
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low text-on-surface text-sm focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-surface-container-low text-[11px] text-on-surface-variant flex flex-col gap-1">
              <span className="font-semibold text-primary">Requisitos de seguridad:</span>
              <span className="flex items-center gap-1">
                <span
                  className={`material-symbols-outlined text-[14px] ${
                    newPassword.length >= 4 ? "text-secondary font-bold" : "text-outline"
                  }`}
                >
                  {newPassword.length >= 4 ? "check" : "circle"}
                </span>
                Al menos 4 caracteres de longitud
              </span>
              <span className="flex items-center gap-1">
                <span
                  className={`material-symbols-outlined text-[14px] ${
                    newPassword && newPassword === confirmPassword
                      ? "text-secondary font-bold"
                      : "text-outline"
                  }`}
                >
                  {newPassword && newPassword === confirmPassword ? "check" : "circle"}
                </span>
                Ambas contraseñas deben ser idénticas
              </span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 rounded-full bg-primary text-white font-label-md text-sm font-bold shadow-md hover:bg-primary-container active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer mt-1 disabled:opacity-60"
            >
              {isSubmitting ? (
                <span className="material-symbols-outlined animate-spin text-[20px]">
                  progress_activity
                </span>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">verified_user</span>
                  <span>Actualizar Contraseña</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onCancel}
              className="w-full h-9 rounded-full text-on-surface-variant hover:text-primary text-xs font-semibold transition-colors cursor-pointer text-center"
            >
              Cancelar y volver al inicio
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
