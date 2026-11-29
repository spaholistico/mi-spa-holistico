import React from "react";

export const ContactSection: React.FC = () => {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-space-xl bg-surface-container-low" id="contacto-seccion">
      <div className="max-w-7xl mx-auto flex flex-col gap-space-lg">
        <div className="text-center max-w-xl mx-auto">
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-semibold">
            Encuéntranos
          </span>
          <h2 className="text-3xl sm:text-4xl font-['Playfair_Display'] text-primary tracking-tight mt-1">
            Contacto &amp; Horarios
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-2">
            Estamos disponibles para responder tus inquietudes y coordinar tu visita a nuestro santuario.
          </p>
        </div>

        {/* Responsive Info Card Grid: 1 col on mobile, 3 col on tablet/desktop */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-6 rounded-3xl bg-surface-container-lowest shadow-xs flex items-start gap-4 border border-outline-variant/20 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">schedule</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-lg text-label-lg font-bold text-primary mb-1">
                Horario de Atención
              </span>
              <span className="font-body-md text-body-md text-on-surface font-medium">
                Lunes a Sábado: 8:30 AM – 6:00 PM
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                Domingos: Sesiones especiales previa cita
              </span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-surface-container-lowest shadow-xs flex items-start gap-4 border border-outline-variant/20 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">location_on</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-lg text-label-lg font-bold text-primary mb-1">
                Ubicación &amp; Consulta
              </span>
              <span className="font-body-md text-body-md text-on-surface font-medium">
                Santuario Holístico Privado
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                Dirección exacta enviada al confirmar tu abono
              </span>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-surface-container-lowest shadow-xs flex items-start gap-4 border border-outline-variant/20 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">description</span>
            </div>
            <div className="flex flex-col">
              <span className="font-label-lg text-label-lg font-bold text-primary mb-1">
                Identificación Legal
              </span>
              <span className="font-body-md text-body-md text-on-surface font-medium">
                RIF: J505788035
              </span>
              <span className="font-label-sm text-label-sm text-on-surface-variant mt-1">
                Mi Spa Holístico Salud y Bienestar
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
