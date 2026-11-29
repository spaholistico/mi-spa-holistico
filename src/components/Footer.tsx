import React from "react";

export const Footer: React.FC = () => {
  return (
    <footer className="mt-space-xl py-12 bg-surface-container-low border-t border-outline-variant/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="flex items-center gap-3 text-primary">
            <img
              src="/logo.jpg"
              alt="Logo Mi Spa Holístico"
              className="w-10 h-10 rounded-full object-cover shadow-xs border border-outline-variant/40"
            />
            <div className="flex flex-col text-left">
              <span className="font-headline-sm text-headline-sm text-primary leading-tight font-semibold">
                Mi Spa Holístico
              </span>
              <span className="text-[11px] text-on-surface-variant uppercase tracking-wider font-medium">
                Salud &amp; Bienestar
              </span>
            </div>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm">
            Armonía, descanso y equilibrio natural para tu salud física y mental.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8">
          <span className="font-label-md text-label-md text-on-surface-variant flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[17px]">call</span>
            <span>Teléfono: 0412-5199036</span>
          </span>
          <span className="font-label-sm text-label-sm text-outline">
            RIF: J505788035
          </span>
        </div>

        <p className="font-label-sm text-label-sm text-outline">
          © Mi Spa Holístico Salud y Bienestar.
        </p>
      </div>
    </footer>
  );
};
