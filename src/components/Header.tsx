import React, { useState, useEffect } from "react";
import { UserSession } from "./LoginModal";
import { getStoredCart, getCartTotalCount } from "../data/cart";

interface HeaderProps {
  onBookClick: () => void;
  onProductsClick: () => void;
  currentUser: UserSession | null;
  onOpenLogin: () => void;
  onLogout: () => void;
  onNavClick?: (sectionId: string) => void;
  onOpenAdmin?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onBookClick,
  onProductsClick,
  currentUser,
  onOpenLogin,
  onLogout,
  onNavClick,
  onOpenAdmin,
}) => {
  const [cartCount, setCartCount] = useState(() => getCartTotalCount(getStoredCart()));

  useEffect(() => {
    const handleCartUpdate = () => {
      setCartCount(getCartTotalCount(getStoredCart()));
    };
    window.addEventListener("msh_cart_updated", handleCartUpdate);
    window.addEventListener("storage", handleCartUpdate);
    return () => {
      window.removeEventListener("msh_cart_updated", handleCartUpdate);
      window.removeEventListener("storage", handleCartUpdate);
    };
  }, []);
  return (
    <header className="fixed top-0 w-full z-40 pt-safe bg-surface/92 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.03)] border-b border-outline-variant/20 transition-all">
      <div className="h-14 sm:h-16 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 max-w-7xl mx-auto">
        {/* Brand Logo & Title */}
        <div
          onClick={() => onNavClick?.("top")}
          className="flex items-center gap-2 sm:gap-3 min-w-0 cursor-pointer group shrink"
        >
          <img
            alt="Logo Mi Spa Holístico"
            className="h-9 w-9 sm:h-11 sm:w-11 rounded-full object-cover shrink-0 shadow-xs border border-secondary-container/80 transition-transform group-hover:scale-105"
            src="/logo.jpg"
          />
          <div className="flex flex-col min-w-0">
            <span className="text-sm sm:text-base lg:text-lg font-headline-sm text-primary tracking-tight truncate leading-tight font-semibold">
              Mi Spa Holístico
            </span>
            <span className="hidden sm:block text-[10px] lg:text-xs text-on-surface-variant truncate uppercase tracking-wider">
              Salud &amp; Bienestar
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-8">
          <button
            onClick={() => onNavClick?.("top")}
            className="font-label-md text-label-md text-on-surface hover:text-primary transition-colors cursor-pointer"
          >
            Inicio
          </button>
          <button
            onClick={() => onNavClick?.("servicios-seccion")}
            className="font-label-md text-label-md text-on-surface hover:text-primary transition-colors cursor-pointer"
          >
            Servicios
          </button>
          <button
            onClick={onProductsClick}
            className="font-label-md text-label-md text-on-surface hover:text-primary transition-colors flex items-center gap-1 cursor-pointer relative"
          >
            <span className="material-symbols-outlined text-[18px] text-secondary">
              storefront
            </span>
            <span>Boutique</span>
            {cartCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-secondary text-white text-[10px] font-bold shadow-2xs">
                {cartCount}
              </span>
            )}
          </button>
          <button
            onClick={() => onNavClick?.("nosotros-seccion")}
            className="font-label-md text-label-md text-on-surface hover:text-primary transition-colors cursor-pointer"
          >
            Nosotros
          </button>
          <button
            onClick={() => onNavClick?.("contacto-seccion")}
            className="font-label-md text-label-md text-on-surface hover:text-primary transition-colors cursor-pointer"
          >
            Contacto
          </button>
        </nav>

        {/* Action Buttons Row: Perfectly sized and spaced for mobile and desktop */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Admin Panel button if administrator/therapist */}
          {(currentUser?.role === "admin" || currentUser?.role === "terapeuta") && onOpenAdmin && (
            <button
              onClick={onOpenAdmin}
              className="h-8 sm:h-9 px-2.5 sm:px-3 rounded-full bg-secondary text-white font-label-sm sm:font-label-md text-xs sm:text-sm font-bold shadow-xs hover:bg-secondary/90 active:scale-95 transition-all flex items-center gap-1 cursor-pointer shrink-0"
              title="Panel de Administración de Productos"
            >
              <span className="material-symbols-outlined text-[16px] sm:text-[18px]">
                admin_panel_settings
              </span>
              <span className="hidden sm:inline">Panel Admin</span>
            </button>
          )}

          {/* Quick link to Booking */}
          <button
            onClick={onBookClick}
            className="h-8 sm:h-9 px-2.5 sm:px-4 rounded-full bg-primary text-on-primary font-label-sm sm:font-label-md text-xs sm:text-sm font-semibold shadow-xs hover:bg-primary-container active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] sm:text-[18px]">
              calendar_month
            </span>
            <span>Agendar</span>
          </button>

          {/* User Account / Session status */}
          <button
            onClick={onOpenLogin}
            className={`h-8 sm:h-9 px-2 sm:px-3 rounded-full flex items-center gap-1 transition-all cursor-pointer ${
              currentUser
                ? "bg-secondary-container text-on-secondary-container font-label-sm text-xs sm:text-sm font-semibold"
                : "bg-surface-container-highest text-primary font-label-sm text-xs sm:text-sm hover:bg-surface-variant"
            }`}
            title={currentUser ? `Usuario: ${currentUser.name}` : "Iniciar Sesión"}
          >
            <span className="material-symbols-outlined text-[17px] sm:text-[19px]">
              {currentUser ? "account_circle" : "login"}
            </span>
            <span className="max-w-[80px] truncate hidden md:inline">
              {currentUser ? currentUser.name.split(" ")[0] : "Ingresar"}
            </span>
          </button>

          {/* Quick logout button if logged in */}
          {currentUser && (
            <button
              onClick={onLogout}
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-surface-container text-on-surface-variant hover:text-error hover:bg-error-container/40 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <span className="material-symbols-outlined text-[17px] sm:text-[18px]">
                logout
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
