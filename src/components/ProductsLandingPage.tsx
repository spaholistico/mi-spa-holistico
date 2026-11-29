import React, { useState, useEffect } from "react";
import { HOLISTIC_PRODUCTS, HolisticProduct } from "../data/products";
import {
  CartItem,
  getStoredCart,
  addToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  getCartTotalCount,
  getCartTotalPrice,
} from "../data/cart";
import { ProductDetailModal } from "./ProductDetailModal";
import { CartModal } from "./CartModal";

interface ProductsLandingPageProps {
  onBack: () => void;
  clientName?: string;
  clientPhone?: string;
  products?: HolisticProduct[];
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
}

export const ProductsLandingPage: React.FC<ProductsLandingPageProps> = ({
  onBack,
  clientName,
  clientPhone,
  products = HOLISTIC_PRODUCTS,
  isAdmin = false,
  onOpenAdmin,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeProduct, setActiveProduct] = useState<HolisticProduct | null>(null);

  // Shopping Cart State
  const [cart, setCart] = useState<CartItem[]>(getStoredCart);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);
  const [cartToast, setCartToast] = useState<string | null>(null);

  useEffect(() => {
    const handleUpdate = () => {
      setCart(getStoredCart());
    };
    window.addEventListener("msh_cart_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("msh_cart_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, []);

  const totalCartCount = getCartTotalCount(cart);
  const totalCartPrice = getCartTotalPrice(cart);

  const handleAddToCart = (product: HolisticProduct, quantity: number = 1) => {
    const updated = addToCart(product, quantity);
    setCart(updated);
    setCartToast(`¡${quantity > 1 ? `${quantity}x ` : ""}${product.name} agregado al pedido!`);
    setTimeout(() => setCartToast(null), 3200);
  };

  const handleUpdateQuantity = (productId: string, quantity: number) => {
    const updated = updateCartQuantity(productId, quantity);
    setCart(updated);
  };

  const handleRemoveFromCart = (productId: string) => {
    const updated = removeFromCart(productId);
    setCart(updated);
  };

  const handleClearCart = () => {
    clearCart();
    setCart([]);
  };

  const categories = [
    "Todos",
    "Cuidado Corporal",
    "Cuidado Facial",
    "Aromaterapia",
    "Herramientas",
    "Nutrición",
  ];

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      selectedCategory === "Todos" || product.category === selectedCategory;
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.shortDesc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col selection:bg-secondary-container selection:text-on-secondary-container">
      {/* Landing Page Sticky Header */}
      <header className="sticky top-0 z-40 pt-safe bg-surface/90 backdrop-blur-xl border-b border-outline-variant/20 shadow-xs">
        <div className="h-16 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 max-w-7xl mx-auto">
          <button
            onClick={onBack}
            className="h-9 sm:h-10 px-3 sm:px-4 rounded-full bg-surface-container text-primary font-label-sm sm:font-label-md text-label-sm sm:text-label-md hover:bg-surface-variant transition-colors flex items-center gap-1.5 sm:gap-2 cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Volver<span className="hidden sm:inline"> al Spa</span></span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 sm:flex-initial justify-center sm:justify-start">
            <img
              src="/logo.jpg"
              alt="Logo Mi Spa Holístico"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover shadow-2xs border border-secondary-container/80 shrink-0"
            />
            <span className="font-headline-sm text-[16px] sm:text-headline-sm text-primary tracking-tight truncate font-semibold">
              Boutique Holística
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && onOpenAdmin && (
              <button
                onClick={onOpenAdmin}
                className="h-9 sm:h-10 px-3 sm:px-4 rounded-full bg-secondary text-white font-label-sm sm:font-label-md text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-xs hover:bg-secondary/90 transition-all cursor-pointer"
                title="Administrar Productos"
              >
                <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
                <span className="hidden sm:inline">Panel Admin</span>
              </button>
            )}

            {/* Shopping Cart Button */}
            <button
              type="button"
              onClick={() => setIsCartModalOpen(true)}
              className="h-9 sm:h-10 px-3 sm:px-4 rounded-full bg-primary text-on-primary font-label-sm sm:font-label-md text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-xs hover:bg-primary-container active:scale-95 transition-all cursor-pointer relative shrink-0"
              title="Ver mi pedido de productos"
            >
              <span className="material-symbols-outlined text-[18px] sm:text-[20px]">
                shopping_bag
              </span>
              <span>Mi Pedido</span>
              {totalCartCount > 0 ? (
                <span className="px-1.5 py-0.2 rounded-full bg-secondary text-white text-[11px] font-extrabold shadow-xs">
                  {totalCartCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner for Products Landing Page */}
      <section className="relative overflow-hidden bg-surface-container-low px-4 sm:px-6 lg:px-8 py-10 lg:py-14 border-b border-outline-variant/20">
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-secondary-container/50 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-sky-400/25 blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto flex flex-col text-center relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm self-center mb-3">
            <span className="material-symbols-outlined text-[16px]">eco</span>
            <span>Fórmulas Botánicas &amp; Herramientas Nobles</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-['Playfair_Display'] text-primary font-medium tracking-tight mb-3">
            Tienda Holística &amp; Elixires
          </h1>

          <p className="text-base sm:text-lg text-on-surface-variant leading-relaxed max-w-2xl mx-auto mb-8">
            Productos botánicos de alta pureza, piedras curativas talladas y macerados orgánicos formulados para elevar tu rutina de bienestar diario.
          </p>

          {/* Trust Value Badges (without "Envío o Retiro") */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto w-full">
            <div className="bg-surface-container-lowest/90 p-3 rounded-2xl shadow-2xs flex sm:flex-col items-center justify-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[22px]">
                spa
              </span>
              <span className="font-label-sm text-label-sm text-on-surface font-semibold leading-tight">
                100% Botánico &amp; Orgánico
              </span>
            </div>
            <div className="bg-surface-container-lowest/90 p-3 rounded-2xl shadow-2xs flex sm:flex-col items-center justify-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[22px]">
                eco
              </span>
              <span className="font-label-sm text-label-sm text-on-surface font-semibold leading-tight">
                Libre de Crueldad Animal
              </span>
            </div>
            <div className="bg-surface-container-lowest/90 p-3 rounded-2xl shadow-2xs flex sm:flex-col items-center justify-center gap-2">
              <span className="material-symbols-outlined text-secondary text-[22px]">
                verified
              </span>
              <span className="font-label-sm text-label-sm text-on-surface font-semibold leading-tight">
                Asesoría Profesional de Miriam
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content: Filter, Search & Responsive Products Grid */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        {/* Search & Categories Bar (Responsive layout) */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          {/* Category Filter Pills */}
          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-none flex-1">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full font-label-sm text-label-sm whitespace-nowrap transition-all cursor-pointer ${
                    isActive
                      ? "bg-primary text-on-primary shadow-xs font-semibold"
                      : "bg-surface-container-lowest text-on-surface-variant hover:text-primary hover:bg-surface-container border border-outline-variant/30"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="relative w-full lg:w-80 shrink-0">
            <span className="material-symbols-outlined absolute left-3.5 top-3 text-[20px] text-on-surface-variant pointer-events-none">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar productos o activos..."
              className="w-full h-11 pl-11 pr-9 rounded-2xl bg-surface-container-lowest text-on-surface font-body-sm text-body-sm placeholder:text-outline border border-outline-variant/30 focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-2.5 text-on-surface-variant hover:text-primary cursor-pointer p-0.5"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between text-on-surface-variant font-label-sm text-label-sm px-1">
          <span>
            Mostrando <strong>{filteredProducts.length}</strong> producto(s)
          </span>
          {selectedCategory !== "Todos" && (
            <button
              onClick={() => setSelectedCategory("Todos")}
              className="text-primary hover:underline font-semibold cursor-pointer"
            >
              Ver todos los productos
            </button>
          )}
        </div>

        {/* Products Grid: Responsive 1 col on mobile, 2 on tablet, 3 on laptop, 4 on desktop */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center bg-surface-container-low rounded-3xl p-8 max-w-md mx-auto w-full">
            <span className="material-symbols-outlined text-[48px] text-outline mb-2">
              search_off
            </span>
            <h3 className="font-headline-sm text-headline-sm text-primary mb-1">
              No se encontraron productos
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-4">
              Prueba buscando con otros términos o selecciona otra categoría.
            </p>
            <button
              onClick={() => {
                setSelectedCategory("Todos");
                setSearchQuery("");
              }}
              className="px-5 py-2 rounded-full bg-primary text-on-primary font-label-md text-label-md shadow-xs cursor-pointer"
            >
              Restablecer Filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="bg-surface-container-lowest rounded-3xl overflow-hidden shadow-sm border border-outline-variant/30 flex flex-col group hover:shadow-md transition-all duration-300"
              >
                {/* Product Image */}
                <div className="relative h-56 w-full overflow-hidden bg-surface-container">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                  {/* Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-sm text-label-sm font-semibold shadow-xs">
                      {product.badge}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-surface-container-lowest/90 text-primary font-label-sm text-label-sm font-semibold backdrop-blur-xs">
                      {product.category}
                    </span>
                  </div>

                  {/* Price Tag */}
                  <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-primary/95 text-on-primary font-headline-sm text-headline-sm font-bold shadow-md">
                    ${product.price.toFixed(2)}
                  </div>

                  {/* Presentation */}
                  <div className="absolute bottom-3 left-3 text-white text-xs font-medium">
                    {product.presentation}
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <h3 className="font-headline-sm text-headline-sm text-primary leading-snug mb-2">
                      {product.name}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed line-clamp-3 mb-4">
                      {product.shortDesc}
                    </p>
                  </div>

                  {/* Action Buttons: Details + Cart add or inline stepper */}
                  <div className="pt-3 border-t border-outline-variant/20 flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveProduct(product)}
                        className="flex-1 h-10 rounded-xl bg-surface-container text-primary font-label-md text-xs font-bold hover:bg-surface-variant active:scale-98 transition-all flex items-center justify-center gap-1 cursor-pointer"
                        title="Ver detalles, ingredientes y modo de uso"
                      >
                        <span className="material-symbols-outlined text-[17px]">
                          info
                        </span>
                        <span>Detalles</span>
                      </button>

                      {/* If not in cart, show "+ Agregar" button; if in cart, show quantity stepper */}
                      {(() => {
                        const itemInCart = cart.find((c) => c.product.id === product.id);
                        if (!itemInCart) {
                          return (
                            <button
                              type="button"
                              onClick={() => handleAddToCart(product, 1)}
                              className="flex-1 h-10 px-2.5 rounded-xl bg-primary text-on-primary font-label-md text-xs font-bold hover:bg-primary-container active:scale-98 transition-all flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                              title="Agregar este producto al pedido"
                            >
                              <span className="material-symbols-outlined text-[17px]">
                                add_shopping_cart
                              </span>
                              <span>+ Agregar</span>
                            </button>
                          );
                        }

                        return (
                          <div className="flex-1 h-10 rounded-xl bg-secondary-container text-on-secondary-container px-1 flex items-center justify-between border border-secondary-container/80 shadow-2xs">
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(product.id, itemInCart.quantity - 1)}
                              className="w-7 h-7 rounded-lg hover:bg-black/10 flex items-center justify-center cursor-pointer transition-colors active:scale-90"
                              title="Disminuir"
                            >
                              <span className="material-symbols-outlined text-[16px]">remove</span>
                            </button>
                            <span className="text-xs font-extrabold text-primary px-1">
                              {itemInCart.quantity} en cesta
                            </span>
                            <button
                              type="button"
                              onClick={() => handleUpdateQuantity(product.id, itemInCart.quantity + 1)}
                              className="w-7 h-7 rounded-lg hover:bg-black/10 flex items-center justify-center cursor-pointer transition-colors active:scale-90"
                              title="Aumentar"
                            >
                              <span className="material-symbols-outlined text-[16px]">add</span>
                            </button>
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}



        {/* Back to spa CTA at bottom */}
        <div className="text-center pt-4 pb-12">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 font-label-md text-label-md text-primary hover:underline cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Volver a la Página Principal del Spa</span>
          </button>
        </div>
      </main>

      {/* Toast Feedback Notification */}
      {cartToast && (
        <div className="fixed top-20 right-4 sm:right-8 z-50 bg-primary text-on-primary px-4 py-2.5 rounded-2xl shadow-xl border border-white/20 flex items-center gap-2 animate-in fade-in slide-in-from-top-3 duration-200 text-xs font-bold">
          <span className="material-symbols-outlined text-[18px] text-emerald-300">check_circle</span>
          <span>{cartToast}</span>
        </div>
      )}

      {/* Floating Bottom Cart Bar when items are selected */}
      {totalCartCount > 0 && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-lg animate-in slide-in-from-bottom-5 duration-300">
          <div className="bg-primary/95 text-on-primary backdrop-blur-md p-3 sm:p-3.5 rounded-2xl sm:rounded-full shadow-2xl border border-white/20 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 pl-2 sm:pl-3">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]">shopping_bag</span>
              </div>
              <div className="leading-tight">
                <span className="text-xs font-bold block">
                  {totalCartCount} {totalCartCount === 1 ? "producto" : "productos"} en tu pedido
                </span>
                <span className="text-[11px] text-white/80">
                  Total: <strong className="text-emerald-300 font-headline-sm text-sm">${totalCartPrice.toFixed(2)}</strong>
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsCartModalOpen(true)}
              className="h-10 px-4 sm:px-5 rounded-full bg-secondary hover:bg-secondary/90 text-white font-label-md text-xs sm:text-sm font-bold shadow-xs active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <span>Ver Mi Pedido</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>
      )}

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
        onOpenCart={() => setIsCartModalOpen(true)}
      />

      {/* Shopping Cart Modal */}
      <CartModal
        isOpen={isCartModalOpen}
        onClose={() => setIsCartModalOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        clientName={clientName}
        clientPhone={clientPhone}
      />
    </div>
  );
};
