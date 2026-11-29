import React, { useState, useEffect } from "react";
import {
  CartItem,
  getCartTotalCount,
  getCartTotalPrice,
} from "../data/cart";

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  clientName?: string;
  clientPhone?: string;
}

export const CartModal: React.FC<CartModalProps> = ({
  isOpen,
  onClose,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  clientName = "",
  clientPhone = "",
}) => {
  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.classList.add("modal-open");
      const origOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.classList.remove("modal-open");
        document.body.style.overflow = origOverflow;
      };
    }
  }, [isOpen]);

  const [customerName, setCustomerName] = useState(clientName);
  const [customerPhone, setCustomerPhone] = useState(clientPhone);
  const [orderNotes, setOrderNotes] = useState("");

  // Sync with props
  useEffect(() => {
    if (clientName && !customerName) setCustomerName(clientName);
    if (clientPhone && !customerPhone) setCustomerPhone(clientPhone);
  }, [clientName, clientPhone]);

  if (!isOpen) return null;

  const totalCount = getCartTotalCount(cart);
  const totalPrice = getCartTotalPrice(cart);

  // Generate structured WhatsApp message
  const generateWhatsAppMessage = () => {
    let msg = `🌿 *PEDIDO DE PRODUCTOS - MI SPA HOLÍSTICO* 🌿\n\n`;
    msg += `¡Hola Lic. Miriam! Deseo solicitar el siguiente pedido de la Boutique Holística:\n\n`;
    msg += `🛍️ *PRODUCTOS SELECCIONADOS (${totalCount} item${totalCount > 1 ? "s" : ""}):*\n`;

    cart.forEach((item, index) => {
      const itemSubtotal = (item.product.price * item.quantity).toFixed(2);
      msg += `${index + 1}. *${item.quantity}x* ${item.product.name} (${item.product.presentation}) - $${itemSubtotal} ($${item.product.price.toFixed(2)} c/u)\n`;
    });

    msg += `\n💰 *TOTAL A PAGAR: $${totalPrice.toFixed(2)}*\n\n`;
    msg += `👤 *Cliente:* ${customerName.trim() || "Cliente"}\n`;
    if (customerPhone.trim()) {
      msg += `📱 *Teléfono:* ${customerPhone.trim()}\n`;
    }

    if (orderNotes.trim()) {
      msg += `📝 *Notas:* ${orderNotes.trim()}\n`;
    }

    msg += `\n¿Tienen disponibilidad de estos productos para coordinar el pago y la entrega? ¡Muchas gracias!`;

    return encodeURIComponent(msg);
  };

  const whatsappUrl = `https://wa.me/584125199036?text=${generateWhatsAppMessage()}`;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-md transition-opacity duration-300"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-2xl bg-surface-container-lowest rounded-t-[28px] sm:rounded-3xl overflow-hidden shadow-2xl border-t sm:border border-outline-variant/30 text-on-surface h-[92vh] sm:h-auto sm:max-h-[90vh] flex flex-col animate-in fade-in slide-in-from-bottom-6 duration-200">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-surface-container-low border-b border-outline-variant/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-primary text-white flex items-center justify-center shadow-xs">
              <span className="material-symbols-outlined text-[22px]">shopping_bag</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-primary font-['Playfair_Display']">
                  Mi Pedido de Productos
                </h2>
                {totalCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-xs font-bold">
                    {totalCount} {totalCount === 1 ? "artículo" : "artículos"}
                  </span>
                )}
              </div>
              <p className="text-xs text-on-surface-variant">
                Boutique Botánica &amp; Cuidados de Mi Spa Holístico
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-variant text-on-surface flex items-center justify-center transition-all cursor-pointer"
            aria-label="Cerrar pedido"
            type="button"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Modal Body */}
        {cart.length === 0 ? (
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center flex-1">
            <div className="w-20 h-20 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant/50 mb-4">
              <span className="material-symbols-outlined text-4xl">remove_shopping_cart</span>
            </div>
            <h3 className="text-lg font-bold text-primary mb-1">
              Tu cesta de pedido está vacía
            </h3>
            <p className="text-sm text-on-surface-variant max-w-sm mb-6 leading-relaxed">
              Explora nuestra tienda botánica y agrega los elixires, óleos o herramientas que deseas pedir.
            </p>
            <button
              onClick={onClose}
              className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label-md text-sm font-semibold shadow-xs hover:bg-primary-container transition-all cursor-pointer"
              type="button"
            >
              Ver Catálogo de Productos
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
            {/* Items List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-on-surface-variant uppercase tracking-wider px-1">
                <span>Productos Seleccionados</span>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("¿Deseas vaciar todos los productos del pedido?")) {
                      onClearCart();
                    }
                  }}
                  className="text-error hover:underline font-semibold cursor-pointer flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">delete_sweep</span>
                  <span>Vaciar Cesta</span>
                </button>
              </div>

              {cart.map((item) => {
                const subtotal = item.product.price * item.quantity;
                return (
                  <div
                    key={item.product.id}
                    className="p-3.5 sm:p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex items-center gap-3 sm:gap-4 shadow-2xs hover:shadow-xs transition-all"
                  >
                    {/* Thumbnail */}
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-surface-container shrink-0">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1608248597359-269c279c7482?auto=format&fit=crop&w=400&q=80";
                        }}
                      />
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[10px] sm:text-xs font-bold text-secondary uppercase tracking-wider">
                          {item.product.category}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-primary">
                          ${subtotal.toFixed(2)}
                        </span>
                      </div>

                      <h4 className="text-xs sm:text-sm font-bold text-primary truncate leading-tight mt-0.5">
                        {item.product.name}
                      </h4>

                      <p className="text-[11px] text-on-surface-variant truncate">
                        {item.product.presentation} • ${item.product.price.toFixed(2)} c/u
                      </p>

                      {/* Quantity Stepper & Remove */}
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-outline-variant/20">
                        {/* Stepper */}
                        <div className="inline-flex items-center rounded-xl bg-surface-container border border-outline-variant/30 p-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                            className="w-7 h-7 rounded-lg hover:bg-surface-variant text-on-surface flex items-center justify-center cursor-pointer transition-colors active:scale-90"
                            title="Disminuir cantidad"
                          >
                            <span className="material-symbols-outlined text-[16px]">remove</span>
                          </button>
                          <span className="w-8 text-center text-xs font-bold text-primary">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                            className="w-7 h-7 rounded-lg hover:bg-surface-variant text-on-surface flex items-center justify-center cursor-pointer transition-colors active:scale-90"
                            title="Aumentar cantidad"
                          >
                            <span className="material-symbols-outlined text-[16px]">add</span>
                          </button>
                        </div>

                        {/* Remove button */}
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.product.id)}
                          className="p-1 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/30 transition-colors cursor-pointer"
                          title="Eliminar del pedido"
                        >
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Customer Details Form */}
            <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 space-y-3">
              <label className="text-xs font-bold text-primary uppercase tracking-wider block">
                Datos de Contacto del Pedido
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-on-surface-variant block mb-1">
                    Tu Nombre *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej. Camila Morales"
                    className="w-full h-10 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-on-surface-variant block mb-1">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Ej. 0414-1234567"
                    className="w-full h-10 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-on-surface-variant block mb-1">
                  Notas o Indicaciones para la Lic. Miriam (Opcional)
                </label>
                <textarea
                  rows={2}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder="Indicaciones especiales, dudas sobre los productos o notas para tu pedido..."
                  className="w-full p-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>
        )}

        {/* Footer / Checkout CTA */}
        {cart.length > 0 && (
          <div className="p-4 sm:p-5 bg-surface-container-low border-t border-outline-variant/30 flex flex-col gap-3 shrink-0 pb-safe">
            {/* Total Row */}
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs text-on-surface-variant block">Total del Pedido</span>
                <span className="text-xs text-secondary font-semibold">
                  {totalCount} producto{totalCount > 1 ? "s" : ""} en total
                </span>
              </div>
              <div className="text-right">
                <span className="text-2xl sm:text-3xl font-bold text-primary font-headline-sm">
                  ${totalPrice.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="w-1/3 h-12 rounded-full bg-surface-container text-on-surface font-label-md text-xs sm:text-sm font-semibold hover:bg-surface-variant transition-colors cursor-pointer"
              >
                Seguir Viendo
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 h-12 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-label-md text-xs sm:text-sm font-bold shadow-md hover:shadow-lg active:scale-98 transition-all flex items-center justify-center gap-2"
                title="Enviar pedido consolidado a la Lic. Miriam por WhatsApp"
              >
                <span className="material-symbols-outlined text-[20px]">chat</span>
                <span>Pedir por WhatsApp ({totalCount})</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
