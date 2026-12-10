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
  const [forgotPhone, setForgotPhone] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [isForgotLoading, setIsForgotLoading] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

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

    if (!forgotEmail.trim() || !forgotPhone.trim()) {
      setErrorMsg("Por favor ingresa tu correo y el teléfono registrado en tu cuenta.");
      return;
    }

    if (forgotNewPassword.length < 4) {
      setErrorMsg("La nueva contraseña debe tener al menos 4 caracteres.");
      return;
    }

    if (forgotNewPassword !== forgotConfirmPassword) {
      setErrorMsg("Las contraseñas no coinciden. Por favor verifícalas.");
      return;
    }

    setIsForgotLoading(true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const API_URL = getApiUrl();

      const res = await fetch(`${API_URL}/api/auth/reset-password-direct`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail.trim().toLowerCase(),
          telefono: forgotPhone.trim(),
          newPassword: forgotNewPassword,
        }),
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
        throw new Error(data.error || "No se pudo actualizar la contraseña.");
      }

      setResetSuccess(true);
      setTimeout(() => {
        setMode("login");
        setResetSuccess(false);
        setForgotPhone("");
        setForgotNewPassword("");
        setForgotConfirmPassword("");
        setErrorMsg("");
      }, 2200);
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
                    setResetSuccess(false);
                    setErrorMsg("");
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

            {/* FORGOT PASSWORD FORM (CAMBIO DIRECTO POR CORREO + TELÉFONO, LÍMITE CADA 7 DÍAS) */}
            {mode === "forgot" ? (
              <div className="space-y-4 animate-fade-in">
                {resetSuccess ? (
                  <div className="p-5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-900 text-center flex flex-col items-center gap-2 shadow-xs">
                    <span className="material-symbols-outlined text-[36px] text-emerald-600">
                      check_circle
                    </span>
                    <span className="font-bold text-base text-emerald-800">¡Contraseña Actualizada!</span>
                    <span className="text-xs text-emerald-700">
                      Tu nueva clave se guardó correctamente. Volviendo al inicio de sesión...
                    </span>
                  </div>
                ) : (
                  <form onSubmit={handleForgotPassword} className="space-y-3.5">
                    <div>
                      <label
                        htmlFor="forgot-modal-email"
                        className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1 font-semibold"
                      >
                        Correo Electrónico Registrado *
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
                    </div>

                    <div>
                      <label
                        htmlFor="forgot-modal-phone"
                        className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1 font-semibold"
                      >
                        Teléfono / WhatsApp Registrado *
                      </label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                          call
                        </span>
                        <input
                          id="forgot-modal-phone"
                          type="tel"
                          value={forgotPhone}
                          onChange={(e) => setForgotPhone(e.target.value)}
                          placeholder="Ej. 0412 1234567"
                          required
                          className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="forgot-modal-new-pass"
                        className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1 font-semibold"
                      >
                        Nueva Contraseña *
                      </label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                          lock
                        </span>
                        <input
                          id="forgot-modal-new-pass"
                          type={showForgotPassword ? "text" : "password"}
                          value={forgotNewPassword}
                          onChange={(e) => setForgotNewPassword(e.target.value)}
                          placeholder="Mínimo 4 caracteres"
                          required
                          className="w-full h-11 pl-10 pr-11 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                        />
                        <button
                          type="button"
                          onClick={() => setShowForgotPassword(!showForgotPassword)}
                          className="absolute right-3 top-2.5 text-on-surface-variant hover:text-primary cursor-pointer p-0.5"
                        >
                          <span className="material-symbols-outlined text-[19px]">
                            {showForgotPassword ? "visibility_off" : "visibility"}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="forgot-modal-confirm-pass"
                        className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1 font-semibold"
                      >
                        Confirmar Nueva Contraseña *
                      </label>
                      <div className="relative">
                        <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                          lock_reset
                        </span>
                        <input
                          id="forgot-modal-confirm-pass"
                          type={showForgotPassword ? "text" : "password"}
                          value={forgotConfirmPassword}
                          onChange={(e) => setForgotConfirmPassword(e.target.value)}
                          placeholder="Repite la nueva contraseña"
                          required
                          className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                        />
                      </div>
                      <p className="text-[11px] text-on-surface-variant mt-1.5 leading-normal">
                        Por seguridad, puedes cambiar tu contraseña 1 vez cada 7 días validando tu correo y teléfono registrado.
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
                          <span className="material-symbols-outlined text-[18px]">verified</span>
                          <span>Guardar Nueva Contraseña</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMode("login");
                        setResetSuccess(false);
                        setErrorMsg("");
                      }}
                      className="w-full h-9 rounded-full text-on-surface-variant hover:text-primary font-label-md text-xs font-semibold transition-colors cursor-pointer text-center"
                    >
                      Volver a Iniciar Sesión
                    </button>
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
                      Teléfono / WhatsApp *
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
                        required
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
                      setResetSuccess(false);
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