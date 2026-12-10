import React, { useState, useEffect } from "react";
import { UserSession } from "./LoginModal";
import { getApiUrl } from "../data/api";

interface LoginScreenProps {
  onLoginSuccess: (user: UserSession) => void;
}

async function fetchJsonWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number = 15000
): Promise<{ ok: boolean; status: number; data: any }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const text = await res.text();
    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { error: "El servidor está iniciando o devolvió una respuesta inválida. Intenta de nuevo en unos segundos." };
    }
    return { ok: res.ok, status: res.status, data };
  } catch (err: any) {
    if (err?.name === "AbortError") {
      throw new Error("El servidor tardó demasiado en responder (puede estar despertando en Render). Intenta pulsar el botón de nuevo.");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [resetPhone, setResetPhone] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingHint, setLoadingHint] = useState("Verificando...");

  // Despertar el backend en segundo plano apenas carga la pantalla (evita esperas largas en Render)
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${getApiUrl()}/api/health`, { signal: controller.signal }).catch(() => {});
    return () => controller.abort();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email || !password) {
      setErrorMsg("Por favor ingresa tu correo y contraseña.");
      return;
    }

    if (password.length < 4) {
      setErrorMsg("La contraseña debe tener al menos 4 caracteres.");
      return;
    }

    setIsLoading(true);
    setLoadingHint("Verificando...");
    const slowTimer = setTimeout(() => {
      setLoadingHint("Conectando con el servidor...");
    }, 3500);

    // 0. ACCESO DIRECTO ADMINISTRADOR / SPA HOLÍSTICO
    const cleanEmail = email.trim().toLowerCase();
    if (
      (cleanEmail === "admin" ||
        cleanEmail === "spaholistico31@gmail.com") &&
      (password === "spaholistico123$1." || password === "admin123")
    ) {
      clearTimeout(slowTimer);
      setTimeout(() => {
        setIsLoading(false);
        const adminSession: UserSession = {
          name: "Admin Spa Holístico",
          email: "spaholistico31@gmail.com",
          role: "admin",
          phone: "04125199036",
        };
        onLoginSuccess(adminSession);
      }, 300);
      return;
    }

    try {
      const API_URL = getApiUrl();

      if (mode === "register") {
        // ----------------------------------------------------
        // 1. FLUJO DE REGISTRO (Envía datos a PostgreSQL)
        // ----------------------------------------------------
        const { ok, data } = await fetchJsonWithTimeout(
          `${API_URL}/api/usuarios/registro`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              nombre: name,
              email: cleanEmail,
              password: password,
              telefono: phone,
            }),
          },
          15000
        );

        if (!ok) {
          throw new Error(data.error || "Ocurrió un error al registrar el usuario.");
        }

        const user: UserSession = {
          id: data.usuario.id,
          name: data.usuario.nombre,
          email: data.usuario.email,
          role: data.usuario.rol || "cliente",
          phone: data.usuario.telefono,
        };

        alert("¡Registro exitoso! Bienvenido/a a la web.");
        onLoginSuccess(user);
      } else {
        // ----------------------------------------------------
        // 2. FLUJO DE INICIO DE SESIÓN (Verifica en PostgreSQL)
        // ----------------------------------------------------
        const { ok, data } = await fetchJsonWithTimeout(
          `${API_URL}/api/usuarios/login`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: cleanEmail,
              password: password,
            }),
          },
          15000
        );

        if (!ok) {
          throw new Error(data.error || "Correo o contraseña incorrectos.");
        }

        const isAdminUser =
          data.usuario.rol === "admin" ||
          cleanEmail === "spaholistico31@gmail.com";

        const isTherapist =
          data.usuario.rol === "terapeuta" ||
          cleanEmail.includes("miriam") ||
          cleanEmail.includes("terapeuta");

        const user: UserSession = {
          id: data.usuario.id,
          name: data.usuario.nombre,
          email: data.usuario.email,
          role: isAdminUser ? "admin" : isTherapist ? "terapeuta" : (data.usuario.rol || "cliente"),
          phone: data.usuario.telefono,
        };

        onLoginSuccess(user);
      }
    } catch (err: any) {
      console.error("🔴 Error en la autenticación:", err);
      setErrorMsg(err.message || "No se pudo conectar con el servidor backend.");
    } finally {
      clearTimeout(slowTimer);
      setIsLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !resetPhone.trim()) {
      setErrorMsg("Por favor ingresa tu correo y el teléfono registrado en tu cuenta.");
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

    setIsLoading(true);
    setLoadingHint("Actualizando clave...");
    const slowTimer = setTimeout(() => {
      setLoadingHint("Conectando con el servidor...");
    }, 3500);

    try {
      const API_URL = getApiUrl();

      const { ok, data } = await fetchJsonWithTimeout(
        `${API_URL}/api/auth/reset-password-direct`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            telefono: resetPhone.trim(),
            newPassword,
          }),
        },
        15000
      );

      if (!ok) {
        throw new Error(data.error || "No se pudo cambiar la contraseña.");
      }

      setResetSuccess(true);
      setTimeout(() => {
        setMode("login");
        setResetSuccess(false);
        setResetPhone("");
        setNewPassword("");
        setConfirmPassword("");
        setPassword("");
        setErrorMsg("");
      }, 2200);
    } catch (err: any) {
      console.error("Error al restablecer contraseña:", err);
      setErrorMsg(err.message || "No se pudo conectar con el servidor backend.");
    } finally {
      clearTimeout(slowTimer);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface flex flex-col justify-center items-center px-4 py-8 relative overflow-hidden">
      {/* Decorative ambient glowing orbs */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-secondary-container/60 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-sky-400/25 blur-3xl pointer-events-none" />

      {/* Main card */}
      <div className="relative z-10 w-full max-w-md bg-surface-container-lowest rounded-3xl p-6 sm:p-8 shadow-xl border border-outline-variant/30 flex flex-col">
        {/* Brand header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-white shadow-md border-2 border-secondary-container/80 flex items-center justify-center mb-3 p-1 overflow-hidden">
            <img
              alt="Logo Mi Spa Holístico - Enfermera Terapeuta Mirian Martinez"
              className="w-full h-full object-cover rounded-full"
              src="/logo.jpg"
            />
          </div>
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-semibold mb-1">
            Santuario de Salud &amp; Bienestar
          </span>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-primary font-semibold tracking-tight">
            Mi Spa Holístico
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1 max-w-xs leading-relaxed">
            Ingresa con tu usuario y contraseña para acceder a la web, agendar rituales y explorar la boutique.
          </p>
        </div>

        {/* Toggle Mode: Iniciar Sesión / Registrarse / Recuperar */}
        {mode === "forgot" ? (
          <div className="flex items-center justify-between p-2.5 bg-surface-container-low rounded-2xl mb-5">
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
              Recuperar Contraseña
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-2 p-1 bg-surface-container-low rounded-2xl mb-5">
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

        {/* Error Alert */}
        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-error-container text-on-error-container font-body-sm text-body-sm flex items-center gap-2 animate-fadeIn">
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{errorMsg}</span>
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
              <form onSubmit={handleForgotPasswordSubmit} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="forgot-email"
                    className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1 font-semibold"
                  >
                    Correo Electrónico Registrado *
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                      mail
                    </span>
                    <input
                      id="forgot-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ejemplo@correo.com"
                      required
                      autoFocus
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="forgot-phone"
                    className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1 font-semibold"
                  >
                    Teléfono / WhatsApp Registrado *
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                      call
                    </span>
                    <input
                      id="forgot-phone"
                      type="tel"
                      value={resetPhone}
                      onChange={(e) => setResetPhone(e.target.value)}
                      placeholder="Ej. 0412 1234567"
                      required
                      className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="forgot-new-password"
                    className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1 font-semibold"
                  >
                    Nueva Contraseña *
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                      lock
                    </span>
                    <input
                      id="forgot-new-password"
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Mínimo 4 caracteres"
                      required
                      className="w-full h-11 pl-10 pr-11 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-2.5 text-on-surface-variant hover:text-primary cursor-pointer p-0.5"
                    >
                      <span className="material-symbols-outlined text-[19px]">
                        {showNewPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="forgot-confirm-password"
                    className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1 font-semibold"
                  >
                    Confirmar Nueva Contraseña *
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                      lock_reset
                    </span>
                    <input
                      id="forgot-confirm-password"
                      type={showNewPassword ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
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
                  disabled={isLoading}
                  className="w-full h-12 rounded-full bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-[20px]">
                        progress_activity
                      </span>
                      <span className="text-sm">{loadingHint}</span>
                    </>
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
                  className="w-full h-10 rounded-full text-on-surface-variant hover:text-primary font-label-md text-xs font-semibold transition-colors cursor-pointer text-center"
                >
                  Volver a Iniciar Sesión
                </button>
              </form>
            )}
          </div>
        ) : (
          /* Credentials Form */
          <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label
                  htmlFor="screen-name"
                  className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1"
                >
                  Nombre Completo *
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                    person
                  </span>
                  <input
                    id="screen-name"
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
                  htmlFor="screen-phone"
                  className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1"
                >
                  Teléfono / WhatsApp *
                </label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                    call
                  </span>
                  <input
                    id="screen-phone"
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
              htmlFor="screen-email"
              className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant mb-1"
            >
              Usuario o Correo *
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                mail
              </span>
              <input
                id="screen-email"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ejemplo@correo.com o tu usuario"
                required
                className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="screen-password"
                className="block font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant"
              >
                Contraseña *
              </label>
              {mode === "login" && (
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setResetSuccess(false);
                    setErrorMsg("");
                  }}
                  className="font-label-sm text-label-sm text-primary hover:underline cursor-pointer"
                >
                  ¿Olvidaste contraseña?
                </button>
              )}
            </div>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3.5 top-3 text-[18px] text-on-surface-variant pointer-events-none">
                lock
              </span>
              <input
                id="screen-password"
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
              <span>Recordar mis datos</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 rounded-full bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <span className="material-symbols-outlined animate-spin text-[20px]">
                  progress_activity
                </span>
                <span className="text-sm">{loadingHint}</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-[20px]">
                  {mode === "login" ? "login" : "how_to_reg"}
                </span>
                <span>{mode === "login" ? "Ingresar a la Web" : "Crear Cuenta & Entrar"}</span>
              </>
            )}
          </button>
        </form>
        )}
      </div>

      {/* Footer copyright */}
      <footer className="mt-6 text-center text-xs text-outline">
        © Mi Spa Holístico Salud &amp; Bienestar. RIF: J505788035
      </footer>
    </div>
  );
};