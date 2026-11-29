import React, { useState } from "react";
import { SERVICE_CATEGORIES, ServiceCategory, Treatment } from "../data/services";

interface ServicesCatalogProps {
  onSelectService: (treatment: Treatment) => void;
  categories?: ServiceCategory[];
}

export const ServicesCatalog: React.FC<ServicesCatalogProps> = ({
  onSelectService,
  categories = SERVICE_CATEGORIES,
}) => {
  // All accordions start closed by default as requested
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({
    "accordion-area-1": false,
    "accordion-area-2": false,
    "accordion-area-3": false,
  });

  const toggleAccordion = (id: string) => {
    setOpenAccordions((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <section
      className="w-full px-4 sm:px-6 lg:px-8 py-space-xl flex flex-col max-w-7xl mx-auto scroll-mt-20"
      id="servicios-seccion"
    >
      <div className="text-center max-w-2xl mx-auto mb-space-lg">
        <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-semibold">
          Rituales &amp; Protocolos Terapéuticos
        </span>
        <h2 className="text-3xl sm:text-4xl font-['Playfair_Display'] text-primary tracking-tight mt-1">
          Catálogo de Servicios
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant mt-space-xs leading-relaxed">
          Explora nuestras tres áreas de especialidad clínica y bienestar
          holístico. Toca cada área para ver sus tratamientos y precios
          detallados.
        </p>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 mt-3 rounded-full bg-secondary-container/60 text-on-secondary-container font-label-sm text-label-sm">
          <span className="material-symbols-outlined text-[16px]">touch_app</span>
          <span>Toca cada área para desplegar o plegar sus tratamientos</span>
        </div>
      </div>

      <div className="flex flex-col gap-space-md">
        {categories.map((category) => {
          const isOpen = !!openAccordions[category.id];
          const isEmeraldOrGreen =
            category.bgColor?.includes("emerald") ||
            category.bgColor?.includes("green") ||
            category.id === "accordion-area-3";
          const activeBgColor = isEmeraldOrGreen
            ? "bg-sky-100 hover:bg-sky-200/80 active:bg-sky-200"
            : category.bgColor;
          return (
            <div
              key={category.id}
              className="flex flex-col rounded-3xl overflow-hidden bg-surface-container-low border border-outline-variant/30 shadow-sm transition-all duration-300"
            >
              {/* Accordion Header */}
              <button
                aria-expanded={isOpen}
                className={`accordion-header w-full p-4 sm:p-5 ${activeBgColor} text-left flex items-center justify-between transition-colors focus:outline-none cursor-pointer`}
                onClick={() => toggleAccordion(category.id)}
                type="button"
              >
                <div className="flex items-center gap-3 sm:gap-4 min-w-0 pr-2">
                  {category.image ? (
                    <div className="w-12 h-12 rounded-2xl overflow-hidden shadow-xs shrink-0 border border-primary/20 bg-primary">
                      <img
                        src={category.image}
                        alt={category.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-2xl bg-primary text-on-primary flex items-center justify-center shadow-xs shrink-0 transition-transform duration-300">
                      <span className="material-symbols-outlined text-[24px]">
                        {category.icon}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-col min-w-0 text-left">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-headline-sm text-headline-sm sm:text-2xl text-primary leading-tight">
                        {category.title}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full bg-primary text-on-primary font-label-sm text-label-sm font-semibold shrink-0">
                        {category.treatments.length} Tratamientos
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5 truncate">
                      {category.subtitle}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-1">
                  <span className="accordion-status-label font-label-sm text-label-sm text-primary font-semibold hidden md:inline">
                    {isOpen ? "Plegar área" : "Desplegar área"}
                  </span>
                  <div
                    className={`accordion-icon-badge w-9 h-9 rounded-full bg-surface-container-lowest/90 flex items-center justify-center text-primary shadow-xs transition-transform duration-300 ease-out ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  >
                    <span className="material-symbols-outlined text-[22px]">
                      expand_more
                    </span>
                  </div>
                </div>
              </button>

              {/* Accordion Content: Fluid CSS grid transition without layout jumps */}
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="accordion-content p-4 sm:p-6 bg-surface-container-low/60">
                    {/* Area Image Banner if configured */}
                    {category.image && (
                      <div className="relative w-full h-44 sm:h-52 mb-6 rounded-2xl overflow-hidden shadow-xs border border-outline-variant/30">
                        <img
                          src={category.image}
                          alt={category.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-end p-4 sm:p-5">
                          <div>
                            <span className="px-3 py-1 rounded-full bg-secondary text-white text-xs font-bold uppercase tracking-wider shadow-xs">
                              {category.title}
                            </span>
                            <p className="text-white text-xs sm:text-sm font-medium mt-1.5 drop-shadow-sm max-w-xl">
                              {category.subtitle}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      {category.treatments.map((treatment) => (
                        <article
                          key={treatment.id}
                          className="flex flex-col justify-between bg-surface-container-lowest rounded-2xl p-5 shadow-xs border border-outline-variant/20 hover:shadow-md transition-all duration-200 overflow-hidden group"
                        >
                          <div>
                            {treatment.image && (
                              <div className="relative -mx-5 -mt-5 mb-4 h-48 overflow-hidden bg-surface-container">
                                <img
                                  src={treatment.image}
                                  alt={treatment.name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                  loading="lazy"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
                              </div>
                            )}
                            <div className="flex items-start justify-between gap-3 mb-2">
                              <span className="inline-block px-2.5 py-1 rounded-md bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold">
                                {treatment.badge}
                              </span>
                              <div className="flex flex-col items-end shrink-0">
                                <span className="text-primary font-headline-sm text-headline-sm font-bold">
                                  ${treatment.price}
                                </span>
                                <span className="inline-block px-2 py-0.5 rounded-md bg-primary-fixed text-on-primary-fixed font-label-sm text-label-sm font-semibold mt-0.5">
                                  Abono 50%: ${treatment.deposit.toFixed(2)}
                                </span>
                              </div>
                            </div>

                            <h4 className="font-headline-sm text-headline-sm text-primary mb-3">
                              {treatment.name}
                            </h4>

                            <div className="bg-surface-container-low/80 p-3.5 rounded-xl mb-4 text-body-sm text-on-surface-variant flex flex-col gap-1.5">
                              <p>
                                <strong className="text-primary font-semibold">
                                  En qué consiste:
                                </strong>{" "}
                                {treatment.consistsOf}
                              </p>
                              <p>
                                <strong className="text-primary font-semibold">
                                  Beneficios:
                                </strong>{" "}
                                {treatment.benefits}
                              </p>
                              {treatment.idealFor && (
                                <p>
                                  <strong className="text-primary font-semibold">
                                    Ideal para:
                                  </strong>{" "}
                                  {treatment.idealFor}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-outline-variant/20">
                            <div className="flex items-center gap-1.5 text-on-surface-variant font-label-sm text-label-sm">
                              <span className="material-symbols-outlined text-[18px] text-secondary">
                                schedule
                              </span>
                              <span className="font-semibold">
                                {treatment.duration} min
                              </span>
                            </div>
                            <button
                              className="h-10 px-5 rounded-full bg-primary text-on-primary font-label-md text-label-md font-semibold shadow-xs hover:bg-primary-container active:scale-95 transition-all cursor-pointer"
                              onClick={() => onSelectService(treatment)}
                              type="button"
                            >
                              Reservar
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
