import React from "react";
import { HOLISTIC_PRODUCTS, HolisticProduct } from "../data/products";

interface ProductsSectionBannerProps {
  onGoToProductsPage: () => void;
  products?: HolisticProduct[];
}

export const ProductsSectionBanner: React.FC<ProductsSectionBannerProps> = ({
  onGoToProductsPage,
  products,
}) => {
  // Take top 4 bestsellers for preview cards on responsive grid
  const previewProducts = (products || HOLISTIC_PRODUCTS).slice(0, 4);

  return (
    <section
      className="w-full px-4 sm:px-6 lg:px-8 py-space-xl bg-surface-container-low relative overflow-hidden"
      id="productos-seccion"
    >
      {/* Subtle organic background blur */}
      <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-secondary-container/50 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-sky-400/25 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto flex flex-col relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-space-lg">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-secondary-container/80 text-on-secondary-container font-label-sm text-label-sm mb-2 shadow-xs">
            <span className="material-symbols-outlined text-[18px]">storefront</span>
            <span>Boutique &amp; Cosmética Natural</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-['Playfair_Display'] text-primary tracking-tight">
            Productos Holísticos &amp; Botánicos
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-2 leading-relaxed">
            Lleva la experiencia del santuario a tu hogar. Óleos prensados en frío, cuarzo rosa auténtico, brumas áuricas y fitoterapia para tu cuidado diario.
          </p>
        </div>

        {/* Featured Teaser Cards: Responsive grid 1 col mobile, 2 col sm, 4 col lg */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-space-lg">
          {previewProducts.map((p) => (
            <div
              key={p.id}
              onClick={onGoToProductsPage}
              className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-xs border border-outline-variant/30 flex flex-col cursor-pointer group hover:shadow-md transition-all"
            >
              <div className="relative h-36 sm:h-44 w-full overflow-hidden bg-surface-container">
                <img
                  src={p.image}
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-md bg-primary/95 text-on-primary text-xs font-bold shadow-xs">
                  ${p.price}
                </span>
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-secondary-container text-on-secondary-container text-[11px] font-semibold">
                  {p.category}
                </span>
              </div>
              <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between">
                <span className="font-label-md text-label-md font-semibold text-primary line-clamp-1">
                  {p.name}
                </span>
                <span className="text-xs text-on-surface-variant line-clamp-1 mt-1">
                  {p.presentation}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Main CTA: Prominent card with button sending to the dedicated landing page */}
        <div className="p-6 sm:p-8 rounded-3xl bg-surface-container-lowest border border-outline-variant/30 shadow-md flex flex-col sm:flex-row items-center justify-between gap-6 max-w-4xl mx-auto w-full">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-14 h-14 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0 shadow-xs mx-auto sm:mx-0">
              <span className="material-symbols-outlined text-[28px]">shopping_bag</span>
            </div>
            <div>
              <h3 className="font-headline-sm text-headline-sm sm:text-xl text-primary font-semibold mb-1">
                Explora la Tienda Botánica Completa
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant max-w-md">
                Descubre todos los elixires, ingredientes detallados, beneficios y pide de forma personalizada.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoToProductsPage}
            className="w-full sm:w-auto h-12 px-7 rounded-full bg-primary text-on-primary font-label-lg text-label-lg shadow-md hover:bg-primary-container active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">storefront</span>
            <span>Ver Catálogo Completo</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </div>
    </section>
  );
};
