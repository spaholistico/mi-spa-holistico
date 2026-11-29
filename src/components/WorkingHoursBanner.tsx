import React, { useState, useEffect } from "react";

interface WorkingHoursBannerProps {
  onBookClick?: () => void;
}

export const WorkingHoursBanner: React.FC<WorkingHoursBannerProps> = ({
  onBookClick,
}) => {
  const [isOpenNow, setIsOpenNow] = useState<boolean>(true);
  const [currentTimeStr, setCurrentTimeStr] = useState<string>("");
  const [isDismissed, setIsDismissed] = useState<boolean>(false);

  useEffect(() => {
    const checkSchedule = () => {
      const now = new Date();
      const day = now.getDay(); // 0: Sunday, 1: Mon, ... 6: Sat
      const hours = now.getHours();
      const minutes = now.getMinutes();
      const totalMinutes = hours * 60 + minutes;

      // Format current time in 12h format
      const formattedTime = now.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      setCurrentTimeStr(formattedTime);

      // Open from Monday (1) to Saturday (6), 08:30 to 18:00
      const openMinutes = 8 * 60 + 30; // 08:30 AM
      const closeMinutes = 18 * 60; // 06:00 PM

      const isWorkingDay = day >= 1 && day <= 6;
      const isWorkingHour = totalMinutes >= openMinutes && totalMinutes < closeMinutes;

      setIsOpenNow(isWorkingDay && isWorkingHour);
    };

    checkSchedule();
    const interval = setInterval(checkSchedule, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  if (isDismissed) return null;

  return (
    <div
      className={`w-full transition-all duration-300 border-b ${
        isOpenNow
          ? "bg-secondary-container/90 text-on-secondary-container border-primary/20"
          : "bg-amber-500/15 text-amber-950 border-amber-500/30 dark:bg-amber-950/40 dark:text-amber-100"
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs sm:text-sm">
        {/* Status Indicator & Text */}
        <div className="flex items-center gap-2.5 text-center sm:text-left min-w-0">
          <span className="relative flex h-3 w-3 shrink-0">
            {isOpenNow ? (
              <>
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 shadow-xs" />
              </>
            ) : (
              <>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500 shadow-xs" />
              </>
            )}
          </span>

          <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2">
            <span className="font-bold tracking-tight">
              {isOpenNow
                ? "🟢 Abierto Ahora — Estamos Laborando"
                : "🌙 Fuera de Horario Laboral — Spa en Reposo"}
            </span>
            <span className="hidden sm:inline opacity-40">•</span>
            <span className="opacity-90 font-medium">
              {isOpenNow
                ? `Horario hoy: 8:30 AM a 6:00 PM (${currentTimeStr || "Activo"})`
                : "Atención presencial: Lun a Sáb (8:30 AM a 6:00 PM). ¡Puedes reservar 24/7!"}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {!isOpenNow && (
            <span className="hidden md:inline text-[11px] font-semibold bg-amber-500/20 px-2 py-0.5 rounded-full">
              Te contactaremos a 1ª hora
            </span>
          )}

          {onBookClick && (
            <button
              onClick={onBookClick}
              className="px-3 py-1 rounded-full bg-primary text-on-primary font-semibold text-xs shadow-2xs hover:bg-primary-container transition-all cursor-pointer"
            >
              Apartar Cita
            </button>
          )}

          <button
            onClick={() => setIsDismissed(true)}
            className="w-6 h-6 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 hover:bg-black/5 transition-opacity cursor-pointer ml-1"
            title="Cerrar aviso"
            aria-label="Cerrar aviso de horario"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>
      </div>
    </div>
  );
};
