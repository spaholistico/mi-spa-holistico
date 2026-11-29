import { getApiUrl } from "../data/api";
import { UserSession } from "../components/LoginModal";

export type PushStatus = "unsupported" | "default" | "granted" | "denied";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function isPushSupported(): boolean {
  if (typeof window === "undefined") return false;
  return (
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export function getPushPermissionStatus(): PushStatus {
  if (!isPushSupported()) return "unsupported";
  return Notification.permission as PushStatus;
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) return null;
  try {
    const registration = await navigator.serviceWorker.register("/sw.js", {
      scope: "/",
    });
    await navigator.serviceWorker.ready;
    return registration;
  } catch (err) {
    console.warn("No se pudo registrar el Service Worker:", err);
    return null;
  }
}

export async function isUserSubscribedToPush(): Promise<boolean> {
  if (!isPushSupported() || Notification.permission !== "granted") {
    return false;
  }
  try {
    const reg = await navigator.serviceWorker.getRegistration("/");
    if (!reg) return false;
    const sub = await reg.pushManager.getSubscription();
    return Boolean(sub);
  } catch {
    return false;
  }
}

export async function subscribeUserToPush(
  user: UserSession
): Promise<{ ok: boolean; message: string; status: PushStatus }> {
  if (!isPushSupported()) {
    return {
      ok: false,
      status: "unsupported",
      message:
        "Tu navegador no soporta notificaciones push o en iPhone/iPad debes agregar la web a tu Pantalla de Inicio primero.",
    };
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      return {
        ok: false,
        status: permission as PushStatus,
        message:
          permission === "denied"
            ? "Has bloqueado las notificaciones. Actívalas desde el candado de la barra de dirección del navegador."
            : "Permiso de notificaciones no concedido.",
      };
    }

    const registration = await registerServiceWorker();
    if (!registration) {
      return {
        ok: false,
        status: "unsupported",
        message:
          "No se pudo activar el servicio en segundo plano. Verifica que la web esté en HTTPS.",
      };
    }

    const API_URL = getApiUrl();
    const keyRes = await fetch(`${API_URL}/api/push/vapid-public-key`);
    if (!keyRes.ok) {
      throw new Error("No se pudo obtener la clave VAPID del servidor.");
    }
    const keyData = await keyRes.json();
    const publicKey = keyData.publicKey;

    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey) as unknown as BufferSource,
      });
    }

    const saveRes = await fetch(`${API_URL}/api/push/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usuario_id: user.id || null,
        email: user.email,
        rol: user.role,
        subscription: subscription.toJSON(),
      }),
    });

    if (!saveRes.ok) {
      throw new Error("No se pudo guardar la suscripción en el servidor.");
    }

    return {
      ok: true,
      status: "granted",
      message: "¡Notificaciones activadas! Recibirás avisos incluso con la web cerrada.",
    };
  } catch (err: any) {
    console.error("Error al suscribir a Push:", err);
    return {
      ok: false,
      status: getPushPermissionStatus(),
      message: err?.message || "Ocurrió un error al activar las notificaciones.",
    };
  }
}

export async function syncExistingPushSubscription(user: UserSession): Promise<void> {
  if (!isPushSupported() || Notification.permission !== "granted") return;
  try {
    const registration = await registerServiceWorker();
    if (!registration) return;
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) return;

    await fetch(`${getApiUrl()}/api/push/subscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usuario_id: user.id || null,
        email: user.email,
        rol: user.role,
        subscription: subscription.toJSON(),
      }),
    });
  } catch (err) {
    console.warn("No se pudo sincronizar suscripción push existente:", err);
  }
}

export async function unsubscribeUserFromPush(): Promise<boolean> {
  if (!isPushSupported()) return false;
  try {
    const registration = await navigator.serviceWorker.getRegistration("/");
    if (!registration) return false;
    const subscription = await registration.pushManager.getSubscription();
    if (!subscription) return true;

    const endpoint = subscription.endpoint;
    await subscription.unsubscribe();

    await fetch(`${getApiUrl()}/api/push/unsubscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint }),
    }).catch(() => {});

    return true;
  } catch (err) {
    console.warn("Error al desactivar notificaciones:", err);
    return false;
  }
}
