import React from "react";

interface HeroProps {
  onBookClick: () => void;
  onExploreClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onBookClick, onExploreClick }) => {
  return (
    <section className="relative w-full overflow-hidden px-4 sm:px-6 lg:px-8 pt-space-lg pb-space-xl bg-surface-container-low">
      {/* Subtle organic ambient glow */}
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-secondary-container/60 blur-3xl pointer-events-none"></div>
      <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-sky-400/25 blur-3xl pointer-events-none"></div>

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Copy & Actions */}
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
            {/* Top sanctuary pill */}
            <div className="inline-flex items-center gap-space-xs px-space-md py-1.5 rounded-full bg-secondary-container/80 text-on-secondary-container font-label-sm text-label-sm mb-space-md shadow-xs">
              <span
                className="material-symbols-outlined text-[16px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                spa
              </span>
              <span>Santuario de Salud &amp; Bienestar</span>
            </div>

            {/* Hero Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-['Playfair_Display'] text-primary tracking-tight mb-space-sm leading-[1.15]">
              Tu Refugio de Calma, Sanación y Bienestar Integral
            </h1>

            {/* Hero Description */}
            <p className="font-body-lg text-body-lg text-on-surface-variant mb-space-lg leading-relaxed max-w-xl">
              Espacio terapéutico concebido para renovar tu cuerpo, apaciguar tu
              mente y revitalizar tu espíritu en un ambiente cálido, consciente y
              armónico.
            </p>

            {/* CTAs */}
            <div className="w-full sm:w-auto flex flex-col sm:flex-row gap-3 mb-space-lg">
              <button
                onClick={onBookClick}
                className="h-12 px-8 inline-flex items-center justify-center gap-space-xs rounded-full bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container active:scale-[0.99] transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">
                  calendar_add_on
                </span>
                <span>Agendar Cita Ahora</span>
              </button>
              <button
                onClick={onExploreClick}
                className="h-12 px-8 inline-flex items-center justify-center gap-space-xs rounded-full bg-surface-container-highest text-primary font-label-lg text-label-lg hover:bg-surface-variant active:scale-[0.99] transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">
                  local_florist
                </span>
                <span>Explorar Tratamientos</span>
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-lg pt-space-xs">
              <div className="flex flex-col items-center lg:items-start text-center lg:text-left p-3 rounded-2xl bg-surface-container-lowest/90 shadow-xs border border-outline-variant/20">
                <span className="material-symbols-outlined text-secondary text-[24px] mb-1">
                  verified_user
                </span>
                <span className="font-label-sm text-label-sm text-on-surface leading-tight font-semibold">
                  Terapeutas Certificados
                </span>
              </div>
              <div className="flex flex-col items-center lg:items-start text-center lg:text-left p-3 rounded-2xl bg-surface-container-lowest/90 shadow-xs border border-outline-variant/20">
                <span className="material-symbols-outlined text-secondary text-[24px] mb-1">
                  eco
                </span>
                <span className="font-label-sm text-label-sm text-on-surface leading-tight font-semibold">
                  100% Orgánico
                </span>
              </div>
              <div className="flex flex-col items-center lg:items-start text-center lg:text-left p-3 rounded-2xl bg-surface-container-lowest/90 shadow-xs border border-outline-variant/20">
                <span className="material-symbols-outlined text-secondary text-[24px] mb-1">
                  favorite
                </span>
                <span className="font-label-sm text-label-sm text-on-surface leading-tight font-semibold">
                  Atención Íntima
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Hero Visual Card with Warm Ambience */}
          <div className="lg:col-span-5 w-full">
            <div className="relative w-full rounded-3xl overflow-hidden shadow-xl group border border-outline-variant/30">
              <div
                className="h-72 sm:h-96 lg:h-[460px] w-full bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
                style={{
                  backgroundImage: "url('/ventosaterapia-hero.jpg')",
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/85 via-inverse-surface/25 to-transparent flex flex-col justify-end p-6 text-left text-inverse-on-surface">
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-sky-300 font-semibold mb-1">
                    Terapia Miofascial Especializada
                  </span>
                  <span className="font-headline-md text-headline-md font-medium">
                    Ventosaterapia Clínica &amp; Descompresión Miofascial
                  </span>
                  <p className="font-body-sm text-body-sm text-inverse-on-surface/80 mt-1 line-clamp-2">
                    Copas de succión controlada para liberación miofascial profunda, drenaje de toxinas y alivio inmediato de contracturas.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
