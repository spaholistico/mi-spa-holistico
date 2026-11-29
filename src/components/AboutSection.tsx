import React, { useState, useEffect } from "react";
import { getStoredAdminProfile, AdminProfile } from "../data/adminProfile";

export const AboutSection: React.FC = () => {
  const [profile, setProfile] = useState<AdminProfile>(getStoredAdminProfile);

  useEffect(() => {
    const handleStorage = () => {
      setProfile(getStoredAdminProfile());
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 py-space-xl bg-surface-container" id="nosotros-seccion">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Leader Profile */}
          <div className="lg:col-span-5 flex flex-col items-center text-center">
            {/* Leader Picture Badge */}
            <div className="relative w-40 h-40 sm:w-48 sm:h-48 rounded-full p-1.5 bg-gradient-to-tr from-primary via-sky-500 to-secondary-container shadow-lg mb-space-md">
              <img
                alt={`${profile.name}, Fundadora y Terapeuta Principal`}
                className="w-full h-full object-cover rounded-full"
                src={profile.image}
              />
              <div className="absolute bottom-1 right-2 w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-md">
                <span className="material-symbols-outlined text-[20px]">verified</span>
              </div>
            </div>

            <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-semibold">
              {profile.title || "Dirección Terapéutica"}
            </span>
            <h2 className="text-3xl sm:text-4xl font-['Playfair_Display'] text-primary tracking-tight mt-1 mb-space-xs">
              Liderado por {profile.name}
            </h2>
            <span className="font-headline-sm text-headline-sm text-secondary italic mb-space-md">
              {profile.subtitle || "Pasión por el Bienestar Integral"}
            </span>

            <p className="font-body-md text-body-md text-on-surface-variant max-w-md leading-relaxed">
              {profile.bio}
            </p>
          </div>

          {/* Right Column: 4 Core Values */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col p-5 rounded-3xl bg-surface-container-lowest shadow-xs border border-outline-variant/20 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-[24px]">person_heart</span>
                </div>
                <h4 className="font-label-lg text-label-lg text-primary font-bold mb-1">
                  Atención Personalizada
                </h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Diagnóstico previo adaptado a tu necesidad corporal única y nivel de fatiga.
                </p>
              </div>

              <div className="flex flex-col p-5 rounded-3xl bg-surface-container-lowest shadow-xs border border-outline-variant/20 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-[24px]">self_improvement</span>
                </div>
                <h4 className="font-label-lg text-label-lg text-primary font-bold mb-1">
                  Salud Integral
                </h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Tratamiento unificado de causas fisiológicas, somáticas y emocionales.
                </p>
              </div>

              <div className="flex flex-col p-5 rounded-3xl bg-surface-container-lowest shadow-xs border border-outline-variant/20 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-[24px]">water_drop</span>
                </div>
                <h4 className="font-label-lg text-label-lg text-primary font-bold mb-1">
                  Relajación Profunda
                </h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Calma somática diseñada para desacelerar y reparar el sistema nervioso central.
                </p>
              </div>

              <div className="flex flex-col p-5 rounded-3xl bg-surface-container-lowest shadow-xs border border-outline-variant/20 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center mb-3">
                  <span className="material-symbols-outlined text-[24px]">workspace_premium</span>
                </div>
                <h4 className="font-label-lg text-label-lg text-primary font-bold mb-1">
                  Ética Profesional
                </h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                  Protocolos estériles, bioseguridad rigurosa y confidencialidad absoluta.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
