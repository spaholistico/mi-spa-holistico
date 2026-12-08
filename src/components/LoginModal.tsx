import React, { useState, useEffect } from "react";
import { getApiUrl } from "../data/api";

export interface UserSession {
  id?: number;
  name: string;
  email: string;
  role: "cliente" | "terapeuta" | "admin";
  phone?: string;
}

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserSession | null;
  onLoginSuccess: (user: UserSession) => void;
  onLogout: () => void;
  onOpenAdmin?: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onLoginSuccess,
  onLogout,
  onOpenAdmin,
}) => {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");
  const [emailSentStatus, setEmailSentStatus] = useState<boolean | null>(null);
  const [fallbackResetCode, setFallbackResetCode] = useState<string | null>(null);
  const [isForgotLoading, setIsForgotLoading] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [forgotStep, setForgotStep] = useState<"email" | "code">("email");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("modal-open");
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.classList.remove("modal-open");
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email || !password) {
      setErrorMsg("Por favor completa todos los campos requeridos.");
      return;
    }

    if (password.length < 4) {
      setErrorMsg("La contraseña debe tener al menos 4 caracteres.");
      return;
    }

    if (mode === "register" && !name.trim()) {
      setErrorMsg("Por favor ingresa tu nombre y apellido.");
      return;
    }

    setIsAuthLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const API_URL = getApiUrl();

      const endpoint =
        mode === "login"
          ? `${API_URL}/api/usuarios/login`
          : `${API_URL}/api/usuarios/registro`;

      const bodyData =
        mode === "login"
          ? { email: email.trim().toLowerCase(), password }
          : {
              nombre: name.trim(),
              email: email.trim().toLowerCase(),
              telefono: phone.trim() || undefined,
              password,
            };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bodyData),
        signal: controller.signal,
      });

      const rawText = await response.text();
      let data: any = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = { error: "El servidor está iniciando. Intenta de nuevo en unos segundos." };
      }

      if (response.ok && data.status === "success") {
        const u = data.usuario || data.user || {};
        // Estructura de sesión real obtenida de PostgreSQL
        const session: UserSession = {
          id: u.id,
          name: u.nombre || u.name || name || "Usuario",
          email: u.email || email,
          role: u.rol || "cliente",
          phone: u.telefono || phone || undefined,
        };

        setSuccessMsg(
          mode === "login"
            ? `¡Bienvenido de nuevo, ${session.name}!`
            : `¡Cuenta creada exitosamente! Bienvenido, ${session.name}.`
        );

        setTimeout(() => {
          onLoginSuccess(session);
          setSuccessMsg("");
          onClose();
        }, 700);
      } else {
        setErrorMsg(data.error || data.message || "Correo o contraseña incorrectos.");
      }
    } catch (error: any) {
      console.error("Error al conectar con la API de usuarios:", error);
      if (error?.name === "AbortError") {
        setErrorMsg("El servidor tardó demasiado en responder. Intenta de nuevo.");
      } else {
        setErrorMsg("No se pudo conectar con el servidor. Verifica tu conexión.");
      }
    } finally {
      clearTimeout(timer);
      setIsAuthLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setForgotSuccess("");
    setEmailSentStatus(null);
    setFallbackResetCode(null);

    if (!forgotEmail) {
      setErrorMsg("Por favor ingresa tu correo electrónico.");
      return;
    }

    setIsForgotLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);

    try {
      const API_URL = getApiUrl();

      const res = await fetch(`${API_URL}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim().toLowerCase() }),
        signal: controller.signal,
      });

      const rawText = await res.text();
      let data: any = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = { error: "El servidor está iniciando. Intenta de nuevo en unos segundos." };
      }

      if (!res.ok) {
        throw new Error(data.error || "Error al procesar la solicitud.");
      }

      const wasSent = Boolean(data.emailSent);
      setEmailSentStatus(wasSent);
      setFallbackResetCode(!wasSent && data.resetCode ? String(data.resetCode) : null);
      setForgotSuccess(
        data.message ||
          (wasSent
            ? `Hemos enviado un código de 6 dígitos a ${forgotEmail}. Por favor revisa tu bandeja de entrada o spam.`
            : "No se pudo enviar el correo desde el servidor, pero puedes usar el código generado en pantalla.")
      );
      setForgotStep("code");
    } catch (err: any) {
      if (err?.name === "AbortError") {
        setErrorMsg("El servidor tardó demasiado en responder. Intenta de nuevo.");
      } else {
        setErrorMsg(err.message || "Error al conectar con el servidor backend.");
      }
    } finally {
      clearTimeout(timer);
      setIsForgotLoading(false);
    }
  };

  const handleResetWithCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const cleanCode = resetCode.trim();
    if (cleanCode.length !== 6) {
      setErrorMsg("El código de verificación debe tener exactamente 6 dígitos.");
      return;
    }

    if (!newPassword || !confirmPassword) {
      setErrorMsg("Por favor completa los campos de contraseña.");
      return;
    }

    if (newPassword.length < 4) {
      setErrorMsg("La nueva contraseña debe tener al menos 4 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg("Las contraseñas no coinciden. Por favor verifícalas.");
      return;
    }

    setIsForgotLoading(true);

    try {
      const API_URL = getApiUrl();
      const res = await fetch(`${API_URL}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail.trim().toLowerCase(),
          code: cleanCode,
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "No se pudo actualizar la contraseña.");
      }

      setResetSuccess(true);
      setTimeout(() => {
        setMode("login");
        setForgotStep("email");
        setResetCode("");
        setNewPassword("");
        setConfirmPassword("");
        setResetSuccess(false);
        setForgotSuccess("");
        setErrorMsg("");
      }, 2500);
    } catch (err: any) {
      console.error("Error al restablecer contraseña:", err);
      setErrorMsg(err.message || "Error al conectar con el servidor backend.");
    } finally {
      setIsForgotLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs transition-opacity duration-300"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-2xl border border-outline-variant/30 text-on-surface overflow-hidden max-h-[92vh] overflow-y-auto">
        <div className="absolute -top-16 -right-16 w-36 h-36 rounded-full bg-secondary-container/50 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-36 h-36 rounded-full bg-sky-400/25 blur-2xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-surface-container-low text-on-surface-variant hover:text-primary hover:bg-surface-container flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Cerrar modal"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {/* If user is already logged in */}
        {currentUser ? (
          <div className="flex flex-col items-center text-center py-4">
            <div className="w-16 h-16 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center mb-3 shadow-sm">
              <span className="material-symbols-outlined text-[32px]">
                {currentUser.role === "terapeuta" ? "medical_services" : "person"}
              </span>
            </div>
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary font-label-sm text-label-sm font-semibold mb-2">
              {currentUser.role === "terapeuta" ? "Terapeuta Autorizado" : "Cliente Registrado"}
            </span>
            <h3 className="font-headline-sm text-headline-sm text-primary mb-1">
              {currentUser.name}
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
              {currentUser.email}
            </p>

            <div className="w-full bg-surface-container-low rounded-2xl p-4 mb-4 text-left text-body-sm space-y-2">
              <div className="flex justify-between items-center text-on-surface-variant">
                <span>Estado de cuenta:</span>
                <span className="font-semibold text-primary flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  Activa
                </span>
              </div>
              <div className="flex justify-between items-center text-on-surface-variant">
                <span>Tipo de Acceso:</span>
                <span className="font-semibold text-secondary capitalize">
                  {currentUser.role === "admin"
                    ? "Administrador Total"
                    : currentUser.role === "terapeuta"
                    ? "Terapeuta Especialista"
                    : "Cliente"}
                </span>
              </div>
              {currentUser.phone && (
                <div className="flex justify-between items-center text-on-surface-variant">
                  <span>Teléfono:</span>
                  <span className="font-semibold text-on-surface">{currentUser.phone}</span>
                </div>
              )}
            </div>

            {(currentUser.role === "admin" || currentUser.role === "terapeuta") && onOpenAdmin && (
              <button
                onClick={() => {
                  onClose();
                  onOpenAdmin();
                }}
                className="w-full h-12 rounded-full bg-primary text-on-primary font-label-md text-label-md font-semibold hover:bg-primary-container active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm mb-3"
              >
                <span className="material-symbols-outlined text-[20px]">admin_panel_settings</span>
                <span>Gestionar Productos (Panel Admin)</span>
              </button>
            )}

            <button
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full h-12 rounded-full bg-error-container text-on-error-container font-label-md text-label-md font-semibold hover:opacity-90 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              Cerrar Sesión
            </button>
          </div>
        ) : (
          <div>
            {/* Header / Brand */}
            <div className="text-center mb-6">
              <div className="w-16 h-16 mx-auto rounded-full bg-white shadow-xs border border-secondary-container/80 flex items-center justify-center mb-2 p-0.5 overflow-hidden">
                <img
                  src="/logo.jpg"
                  alt="Logo Mi Spa Holístico"
                  className="w-full h-full object-cover rounded-full"
                />
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container/60 text-on-secondary-container font-label-sm text-label-sm mb-2">
                <span className="material-symbols-outlined text-[15px]">spa</span>
                <span>Mi Spa Holístico</span>
              </div>
              <h2 className="font-headline-md text-headline-md text-primary font-medium tracking-tight">
                {mode === "login" ? "Acceso al Portal" : "Crear Nueva Cuenta"}
              </h2>
              <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">
                {mode === "login"
                  ? "Ingresa a tu cuenta para gestionar tus citas y rituales"
                  : "Regístrate para agendar y guardar tu historial de bienestar"}
              </p>
            </div>

            {/* Mode Tabs or Back Button */}
            {mode === "forgot" ? (
              <div className="flex items-center justify-between p-2 bg-surface-container-low rounded-2xl mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMsg("");
                    setForgotSuccess("");
                  }}
                  className="px-3 py-1.5 rounded-xl bg-surface-container text-primary font-label-md text-xs font-bold hover:bg-surface-variant transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  <span>Volver</span>
                </button>
                <span className="font-label-md text-xs font-bold text-primary pr-2">
                  Recuperación de Contraseña
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-2 p-1 bg-surface-container-low rounded-2xl mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMsg("");
                  }}
                  className={`py-2 rounded-xl font-label-md text-label-md font-semibold transition-all cursor-pointer ${
                    mode === "login"
                      ? "bg-surface-container-lowest text-primary shadow-xs"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  Iniciar Sesión
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("register");
                    setErrorMsg("");
                  }}
                  className={`py-2 rounded-xl font-label-md text-label-md font-semibold transition-all cursor-pointer ${
                    mode === "register"
                      ? "bg-surface-container-lowest text-primary shadow-xs"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  Registrarse
                </button>
              </div>
            )}

            {/* Alert Messages */}
            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">error</span>
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="mb-4 p-3 rounded-xl bg-secondary-container text-on-secondary-container font-body-sm text-body-sm flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px]">check_circle</span>
                <span>{successMsg}</span>
              </div>
            )}

            {/* FORGOT PASSWORD FORM (FLUJO 6 DÍGITOS) */}
            {mode === "forgot" ? (
              <div className="space-y-4 animate-fade-in">
                {resetSuccess ? (
                  <div className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-900 text-center flex flex-col items-center gap-2 shadow-xs">
                    <span className="material-symbols-outlined text-[36px] text-emerald-600">
                      check_circle
                    </span>
                    <span className="font-bold text-base text-emerald-800">¡Contraseña Actualizada!</span>
                    <span className="text-xs text-emerald-700">
                      Tu clave ha sido restablecida exitosamente. Redirigiéndote al inicio de sesión...
                    </span>
                  </div>
                ) : forgotStep === "email" ? (
                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <div>
                      <label
                        htmlFor="forgot-modal-email"
                        className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1 font-semibold"
                      >
                        Correo Electrónico *
                      </label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                          mail
                        </span>
                        <input
                          id="forgot-modal-email"
                          type="email"
                          value={forgotEmail}
                          onChange={(e) => setForgotEmail(e.target.value)}
                          placeholder="nombre@ejemplo.com"
                          required
                          autoFocus
                          className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                        />
                      </div>
                      <p className="text-[11px] text-on-surface-variant mt-1.5 leading-normal">
                        Te enviaremos un código de seguridad de 6 dígitos para que verifiques tu identidad y crees tu nueva clave.
                      </p>
                    </div>

                    <button
                      type="submit"
                      disabled={isForgotLoading}
                      className="w-full h-12 rounded-full bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-60"
                    >
                      {isForgotLoading ? (
                        <span className="material-symbols-outlined animate-spin text-[20px]">
                          progress_activity
                        </span>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-[18px]">pin</span>
                          <span>Enviar Código de 6 Dígitos</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMode("login");
                        setErrorMsg("");
                        setForgotSuccess("");
                      }}
                      className="w-full h-9 rounded-full text-on-surface-variant hover:text-primary font-label-md text-xs font-semibold transition-colors cursor-pointer text-center"
                    >
                      Volver a Iniciar Sesión
                    </button>
                  </form>
                ) : (
                  /* PASO 2: INGRESO DE CÓDIGO DE 6 DÍGITOS Y NUEVA CLAVE */
                  <form onSubmit={handleResetWithCode} className="space-y-4">
                    {forgotSuccess && (
                      <div
                        className={`p-3.5 rounded-2xl text-xs flex flex-col gap-2 shadow-2xs border ${
                          emailSentStatus === false
                            ? "bg-amber-50 border-amber-300 text-amber-950"
                            : "bg-secondary-container/70 border-secondary/30 text-on-secondary-container"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <span
                            className={`material-symbols-outlined text-[18px] shrink-0 mt-0.5 ${
                              emailSentStatus === false ? "text-amber-700" : "text-primary"
                            }`}
                          >
                            {emailSentStatus === false ? "warning" : "mark_email_read"}
                          </span>
                          <div className="flex flex-col">
                            <span
                              className={`font-bold ${
                                emailSentStatus === false ? "text-amber-900" : "text-primary"
                              }`}
                            >
                              {emailSentStatus === false
                                ? "No se pudo enviar el correo"
                                : "Código Enviado"}
                            </span>
                            <span className="text-[11px] leading-relaxed">
                              {emailSentStatus === false ? (
                                forgotSuccess
                              ) : (
                                <>
                                  Revisa tu correo <strong>{forgotEmail}</strong> (bandeja de entrada o spam) e ingresa el código de 6 dígitos:
                                </>
                              )}
                            </span>
                          </div>
                        </div>

                        {emailSentStatus === false && fallbackResetCode && (
                          <div className="mt-1 p-2.5 rounded-xl bg-white/90 border border-amber-300 flex items-center justify-between gap-2">
                            <div className="flex flex-col">
                              <span className="text-[10px] uppercase tracking-wider text-amber-800 font-semibold">
                                Código generado (válido 15 min)
                              </span>
                              <span className="font-mono text-lg font-extrabold tracking-[0.25em] text-primary">
                                {fallbackResetCode}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setResetCode(fallbackResetCode)}
                              className="px-3 py-1.5 rounded-lg bg-primary text-white text-[11px] font-bold hover:bg-primary-container transition-colors cursor-pointer shrink-0"
                            >
                              Usar código
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Input Código de 6 Dígitos */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label
                          htmlFor="modal-reset-code"
                          className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold"
                        >
                          Código de 6 Dígitos *
                        </label>
                        <button
                          type="button"
                          onClick={() => setForgotStep("email")}
                          className="text-[11px] text-primary hover:underline font-semibold cursor-pointer"
                        >
                          Cambiar correo
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          id="modal-reset-code"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={6}
                          value={resetCode}
                          onChange={(e) => setResetCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                          placeholder="• • • • • •"
                          required
                          autoFocus
                          className="w-full h-12 text-center font-mono text-2xl tracking-[0.45em] font-extrabold rounded-xl bg-surface-container-low text-primary placeholder:text-outline/40 focus:outline-none focus:ring-2 focus:ring-primary shadow-xs border border-primary/20"
                        />
                      </div>
                    </div>

                    {/* Nueva Contraseña */}
                    <div>
                      <label
                        htmlFor="modal-reset-new-password"
                        className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1 font-semibold"
                      >
                        Nueva Contraseña *
                      </label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                          lock
                        </span>
                        <input
                          id="modal-reset-new-password"
                          type={showNewPassword ? "text" : "password"}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Mínimo 4 caracteres"
                          required
                          className="w-full h-11 pl-10 pr-10 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3.5 top-3 text-on-surface-variant hover:text-on-surface cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {showNewPassword ? "visibility_off" : "visibility"}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Confirmar Contraseña */}
                    <div>
                      <label
                        htmlFor="modal-reset-confirm-password"
                        className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1 font-semibold"
                      >
                        Confirmar Nueva Contraseña *
                      </label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                          lock_reset
                        </span>
                        <input
                          id="modal-reset-confirm-password"
                          type={showNewPassword ? "text" : "password"}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Repite la contraseña"
                          required
                          className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isForgotLoading || resetCode.length !== 6}
                      className="w-full h-12 rounded-full bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-50"
                    >
                      {isForgotLoading ? (
                        <span className="material-symbols-outlined animate-spin text-[20px]">
                          progress_activity
                        </span>
                      ) : (
                        <>
                          <span className="material-symbols-outlined text-[18px]">verified</span>
                          <span>Restablecer Contraseña</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        disabled={isForgotLoading}
                        className="text-[11px] text-primary hover:underline font-semibold cursor-pointer"
                      >
                        ¿Reenviar código?
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMode("login");
                          setForgotStep("email");
                          setErrorMsg("");
                          setForgotSuccess("");
                        }}
                        className="text-[11px] text-on-surface-variant hover:text-primary font-semibold cursor-pointer"
                      >
                        Volver a Iniciar Sesión
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : (
              /* Normal Form */
              <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <>
                  <div>
                    <label
                      htmlFor="reg-name"
                      className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1"
                    >
                      Nombre y Apellido *
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                        person
                      </span>
                      <input
                        id="reg-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ej. Valeria Gómez"
                        required
                        className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-phone"
                      className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1"
                    >
                      Teléfono / WhatsApp (Opcional)
                    </label>
                    <div className="relative">
                      <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                        call
                      </span>
                      <input
                        id="reg-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Ej. 0412 1234567"
                        className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="login-email"
                  className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1"
                >
                  Correo Electrónico *
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                    mail
                  </span>
                  <input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nombre@ejemplo.com"
                    required
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="login-password"
                    className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant font-semibold"
                  >
                    Contraseña *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setErrorMsg("");
                      setSuccessMsg("");
                      setForgotEmail(email);
                    }}
                    className="font-label-sm text-label-sm text-primary hover:underline cursor-pointer"
                  >
                    ¿Olvidaste contraseña?
                  </button>
                </div>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                    lock
                  </span>
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-on-surface-variant hover:text-primary cursor-pointer p-0.5"
                    aria-label={showPassword ? "Ocultar contraseña" : "Ver contraseña"}
                  >
                    <span className="material-symbols-outlined text-[19px]">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer font-body-sm text-body-sm text-on-surface-variant select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded text-primary focus:ring-primary accent-primary cursor-pointer"
                  />
                  <span>Recordar sesión</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={isAuthLoading}
                className="w-full h-12 rounded-full bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-60"
              >
                {isAuthLoading ? (
                  <>
                    <span className="material-symbols-outlined animate-spin text-[20px]">
                      progress_activity
                    </span>
                    <span>Verificando...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]">
                      {mode === "login" ? "login" : "how_to_reg"}
                    </span>
                    <span>{mode === "login" ? "Entrar a mi Cuenta" : "Completar Registro"}</span>
                  </>
                )}
              </button>
            </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};