/**
 * Helper centralizado para obtener la URL base del servidor backend.
 * Prioriza VITE_API_URL en producción y soporta desarrollo local / Dev Tunnels.
 */
export const getApiUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, "");
  }

  if (typeof window === "undefined") {
    return "http://localhost:5000";
  }

  return window.location.hostname.includes("devtunnels.ms")
    ? `https://${window.location.hostname.replace("-3000", "-5000")}`
    : `http://${window.location.hostname || "localhost"}:5000`;
};