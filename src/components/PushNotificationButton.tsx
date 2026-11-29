import React, { useEffect, useState } from "react";
import { UserSession } from "./LoginModal";
import {
  isPushSupported,
  getPushPermissionStatus,
  isUserSubscribedToPush,
  subscribeUserToPush,
  unsubscribeUserFromPush,
  PushStatus,
} from "../utils/pushNotifications";

interface PushNotificationButtonProps {
  currentUser: UserSession;
  variant?: "compact" | "banner";
  labelIdle?: string;
  labelActive?: string;
  onStatusMessage?: (msg: string, type?: "success" | "info") => void;
}

export const PushNotificationButton: React.FC<PushNotificationButtonProps> = ({
  currentUser,
  variant = "compact",
  labelIdle,
  labelActive = "Avisos Activos",
  onStatusMessage,
}) => {
  const [supported] = useState<boolean>(() => isPushSupported());
  const [status, setStatus] = useState<PushStatus>(() => getPushPermissionStatus());
  const [subscribed, setSubscribed] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>("");

  const isAdmin = currentUser.role === "admin" || currentUser.role === "terapeuta";
  const defaultIdleLabel = isAdmin
    ? "Activar Alertas de Reservas"
    : "Activar Notificaciones";

  useEffect(() => {
    let mounted = true;
    const check = async () => {
      const isSub = await isUserSubscribedToPush();
      if (mounted) {
        setSubscribed(isSub);
        setStatus(getPushPermissionStatus());
      }
    };
    check();
    return () => {
      mounted = false;
    };
  }, [currentUser.id, currentUser.email]);

  const handleToggle = async () => {
    setLoading(true);
    setFeedback("");
    try {
      if (subscribed) {
        const ok = await unsubscribeUserFromPush();
        if (ok) {
          setSubscribed(false);
          const msg = "Notificaciones push desactivadas en este dispositivo.";
          setFeedback(msg);
          onStatusMessage?.(msg, "info");
        }
      } else {
        const res = await subscribeUserToPush(currentUser);
        setStatus(res.status);
        setSubscribed(res.ok);
        setFeedback(res.message);
        onStatusMessage?.(res.message, res.ok ? "success" : "info");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!supported && variant === "compact") {
    return null;
  }

  if (variant === "banner") {
    if (subscribed) {
      return (
        <div className="mt-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-emerald-700 text-[22px]">
              notifications_active
            </span>
            <div>
              <p className="text-xs sm:text-sm font-bold text-emerald-900">
                Notificaciones Push activadas
              </p>
              <p className="text-xs text-emerald-800/90">
                Te avisaremos en este dispositivo en cuanto la Lic. Mirian confirme tu cita, incluso si cierras la web.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleToggle}
            disabled={loading}
            className="text-xs font-semibold text-emerald-800 hover:underline shrink-0 cursor-pointer"
          >
            Desactivar
          </button>
        </div>
      );
    }

    return (
      <div className="mt-4 p-4 rounded-2xl bg-primary/5 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
        <div className="flex items-start gap-2.5">
          <span className="material-symbols-outlined text-primary text-[22px] mt-0.5">
            notifications_active
          </span>
          <div>
            <p className="text-xs sm:text-sm font-bold text-primary">
              ¿Quieres recibir aviso cuando la Lic. Mirian acepte tu reserva?
            </p>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Activa las notificaciones push en tu navegador o celular (funciona incluso con la pestaña cerrada).
            </p>
            {feedback && (
              <p className="text-xs font-medium text-amber-800 mt-1.5">{feedback}</p>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={handleToggle}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-primary text-white hover:bg-primary/90 active:scale-95 text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 cursor-pointer shadow-xs transition-all"
        >
          <span className="material-symbols-outlined text-[16px]">
            {loading ? "progress_activity" : "notifications"}
          </span>
          <span>{loading ? "Activando..." : labelIdle || defaultIdleLabel}</span>
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      title={
        subscribed
          ? "Notificaciones Push activadas (pulsa para desactivar)"
          : status === "denied"
          ? "Notificaciones bloqueadas en el navegador"
          : "Activar notificaciones Push en este dispositivo"
      }
      className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shrink-0 border ${
        subscribed
          ? "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100"
          : status === "denied"
          ? "bg-rose-50 text-rose-700 border-rose-200"
          : "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"
      }`}
    >
      <span className="material-symbols-outlined text-[16px]">
        {subscribed
          ? "notifications_active"
          : status === "denied"
          ? "notifications_off"
          : "notifications"}
      </span>
      <span>
        {loading
          ? "..."
          : subscribed
          ? labelActive
          : status === "denied"
          ? "Bloqueadas"
          : labelIdle || defaultIdleLabel}
      </span>
    </button>
  );
};
