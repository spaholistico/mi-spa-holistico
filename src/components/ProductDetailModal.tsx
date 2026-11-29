import React, { useState, useEffect } from "react";
import { HolisticProduct } from "../data/products";

interface ProductDetailModalProps {
  product: HolisticProduct | null;
  onClose: () => void;
  onAddToCart?: (product: HolisticProduct, quantity: number) => void;
  onOpenCart?: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
  onOpenCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setAddedFeedback(false);
    }
  }, [product]);

  // Lock body scroll and set modal-open class when active
  useEffect(() => {
    if (product) {
      document.body.classList.add("modal-open");
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.classList.remove("modal-open");
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [product]);

  if (!product) return null;

  const handleAdd = () => {
    if (onAddToCart && product) {
      onAddToCart(product, quantity);
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 2500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-md transition-opacity duration-300"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg bg-surface-container-lowest rounded-t-[28px] sm:rounded-3xl overflow-hidden shadow-2xl border-t sm:border border-outline-variant/30 text-on-surface h-[92vh] sm:h-auto sm:max-h-[90vh] flex flex-col animate-in fade-in slide-in-from-bottom-6 duration-200">
        {/* Sticky Header with image */}
        <div className="relative h-56 sm:h-60 w-full overflow-hidden shrink-0 bg-surface-container">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/85 via-transparent to-black/30" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-surface-container-lowest/90 text-on-surface hover:bg-surface-container-lowest flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer shadow-md"
            aria-label="Cerrar detalle"
          >
            <span className="material-symbols-outlined text-[22px]">close</span>
          </button>

          {/* Badge & Category */}
          <div className="absolute top-4 left-4 flex gap-2">
            <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold shadow-xs">
              {product.badge}
            </span>
            <span className="px-3 py-1 rounded-full bg-surface-container-lowest/90 text-primary font-label-sm text-label-sm font-semibold backdrop-blur-xs">
              {product.category}
            </span>
          </div>

          {/* Title & Price on image bottom */}
          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-inverse-on-surface">
            <div className="pr-3">
              <span className="font-label-sm text-label-sm text-emerald-300 uppercase tracking-wider block">
                {product.presentation}
              </span>
              <h3 className="font-headline-sm text-headline-sm text-white font-medium leading-snug">
                {product.name}
              </h3>
            </div>
            <div className="text-right shrink-0">
              <span className="font-headline-md text-headline-md font-bold text-emerald-300">
                ${product.price.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable details */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 text-on-surface flex-1 overscroll-contain">
          {/* Detailed description */}
          <div>
            <h4 className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold mb-1">
              Descripción &amp; Propósito Terapéutico
            </h4>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Benefits */}
          <div className="bg-surface-container-low p-4 rounded-2xl">
            <h4 className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold mb-2 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px]">verified</span>
              Beneficios Clave
            </h4>
            <ul className="space-y-1.5">
              {product.benefits.map((b, idx) => (
                <li
                  key={idx}
                  className="font-body-sm text-body-sm text-on-surface-variant flex items-start gap-2"
                >
                  <span className="material-symbols-outlined text-secondary text-[18px] shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Ingredients */}
          <div>
            <h4 className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold mb-1 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px]">eco</span>
              Ingredientes &amp; Origen
            </h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              {product.ingredients}
            </p>
          </div>

          {/* Mode of Use */}
          <div className="bg-secondary-container/50 p-4 rounded-2xl border border-secondary-container/70">
            <h4 className="font-label-sm text-label-sm uppercase tracking-wider text-primary font-bold mb-1 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[18px]">self_improvement</span>
              Modo de Aplicación Sugerido
            </h4>
            <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
              {product.howToUse}
            </p>
          </div>
        </div>

        {/* Action footer: Fixed at bottom of modal */}
        <div className="p-4 bg-surface-container-low border-t border-outline-variant/20 flex flex-col gap-3 shrink-0 pb-safe">
          {/* Quantity Stepper & Price Calculation */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">
                Cantidad:
              </span>
              <div className="inline-flex items-center rounded-xl bg-surface-container border border-outline-variant/30 p-0.5">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-lg hover:bg-surface-variant text-on-surface flex items-center justify-center cursor-pointer transition-colors active:scale-90"
                  title="Disminuir cantidad"
                >
                  <span className="material-symbols-outlined text-[18px]">remove</span>
                </button>
                <span className="w-9 text-center text-sm font-bold text-primary">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 rounded-lg hover:bg-surface-variant text-on-surface flex items-center justify-center cursor-pointer transition-colors active:scale-90"
                  title="Aumentar cantidad"
                >
                  <span className="material-symbols-outlined text-[18px]">add</span>
                </button>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-on-surface-variant block uppercase">Subtotal</span>
              <span className="text-lg font-bold text-primary font-headline-sm">
                ${(product.price * quantity).toFixed(2)}
              </span>
            </div>
          </div>

          {/* Action Buttons Row */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              type="button"
              className="h-12 px-4 rounded-full bg-surface-container text-on-surface font-label-md text-xs sm:text-sm font-semibold hover:bg-surface-variant transition-colors cursor-pointer shrink-0"
            >
              Volver
            </button>

            <button
              type="button"
              onClick={handleAdd}
              className={`flex-1 h-12 rounded-full font-label-md text-xs sm:text-sm font-bold shadow-md active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                addedFeedback
                  ? "bg-secondary text-white animate-pulse"
                  : "bg-primary text-on-primary hover:bg-primary-container"
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {addedFeedback ? "check_circle" : "add_shopping_cart"}
              </span>
              <span>
                {addedFeedback
                  ? `¡${quantity} agregado${quantity > 1 ? "s" : ""} al pedido!`
                  : `+ Agregar al Pedido ($${(product.price * quantity).toFixed(2)})`}
              </span>
            </button>

            {onOpenCart && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCart();
                }}
                className="h-12 px-3.5 rounded-full bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80 flex items-center justify-center cursor-pointer shrink-0 transition-all shadow-xs"
                title="Ver bolsa de compras"
              >
                <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
