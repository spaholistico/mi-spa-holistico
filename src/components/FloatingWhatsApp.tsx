import React from "react";

export const FloatingWhatsApp: React.FC = () => {
  return (
    <aside
      id="floating-whatsapp-container"
      className="fixed right-4 sm:right-6 bottom-20 md:bottom-6 z-30 transition-all duration-300 pointer-events-auto"
    >
      <a
        aria-label="Contactar por WhatsApp"
        className="flex items-center justify-center w-14 h-14 rounded-full bg-primary text-on-primary shadow-[0_8px_20px_-4px_rgba(11,56,38,0.35)] hover:bg-primary-container transition-all active:scale-95 cursor-pointer"
        href="https://wa.me/584125199036"
        target="_blank"
        rel="noopener noreferrer"
        title="Chatear por WhatsApp con Miriam"
      >
        <span className="material-symbols-outlined text-[26px]">forum</span>
      </a>
    </aside>
  );
};
