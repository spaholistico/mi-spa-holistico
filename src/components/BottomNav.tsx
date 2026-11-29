import React from "react";

export type NavTab = "inicio" | "servicios" | "productos" | "reservar" | "cuenta";

interface BottomNavProps {
  activeTab: NavTab;
  onTabClick: (tab: NavTab) => void;
  isLoggedIn?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onTabClick,
  isLoggedIn = false,
}) => {
  const tabs = [
    { id: "inicio" as NavTab, label: "Inicio", icon: "home" },
    { id: "servicios" as NavTab, label: "Servicios", icon: "spa" },
    { id: "productos" as NavTab, label: "Productos", icon: "storefront" },
    { id: "reservar" as NavTab, label: "Reservar", icon: "calendar_month" },
    {
      id: "cuenta" as NavTab,
      label: isLoggedIn ? "Mi Cuenta" : "Ingresar",
      icon: isLoggedIn ? "account_circle" : "person",
    },
  ];

  return (
    <nav id="bottom-navigation-bar" className="md:hidden fixed bottom-0 w-full z-30 pb-safe bg-surface/90 backdrop-blur-xl shadow-[0_-2px_12px_rgba(0,0,0,0.04)] border-t border-outline-variant/20 transition-all">
      <div className="flex justify-around items-center h-16 px-space-xs max-w-lg mx-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              className={`flex flex-col items-center justify-center min-w-[54px] min-h-[44px] h-full transition-colors gap-0.5 cursor-pointer ${
                isActive
                  ? "text-primary font-semibold"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
              onClick={() => onTabClick(tab.id)}
              type="button"
            >
              <span
                className="material-symbols-outlined text-[21px]"
                style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
              >
                {tab.icon}
              </span>
              <span className="font-label-sm text-label-sm">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
