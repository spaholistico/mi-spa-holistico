import { useState, useEffect } from "react";
import { ALL_TREATMENTS, Treatment, ServiceCategory, getStoredServices, saveStoredServices } from "./data/services";
import { getStoredProducts, saveStoredProducts, HolisticProduct } from "./data/products";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { ServicesCatalog } from "./components/ServicesCatalog";
import { ProductsSectionBanner } from "./components/ProductsSectionBanner";
import { ProductsLandingPage } from "./components/ProductsLandingPage";
import { AboutSection } from "./components/AboutSection";
import { BookingWizard } from "./components/BookingWizard";
import { ContactSection } from "./components/ContactSection";
import { Footer } from "./components/Footer";
import { BottomNav, NavTab } from "./components/BottomNav";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { LoginModal, UserSession } from "./components/LoginModal";
import { LoginScreen } from "./components/LoginScreen";
import { WorkingHoursBanner } from "./components/WorkingHoursBanner";
import { AdminLandingPage } from "./components/AdminLandingPage";
import { ResetPasswordScreen } from "./components/ResetPasswordScreen";
import { PushNotificationButton } from "./components/PushNotificationButton";
import { syncExistingPushSubscription } from "./utils/pushNotifications";

export default function App() {
  const [services, setServices] = useState<ServiceCategory[]>(getStoredServices);
  const [selectedTreatment, setSelectedTreatment] = useState<Treatment>(
    ALL_TREATMENTS[0]
  );
  const [activeTab, setActiveTab] = useState<NavTab>("inicio");
  const [currentView, setCurrentView] = useState<"home" | "products" | "admin">("home");
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [products, setProducts] = useState<HolisticProduct[]>(getStoredProducts);

  // Check for reset_token in URL query parameters (search, hash or full href)
  const [resetToken, setResetToken] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const searchToken = searchParams.get("reset_token") || searchParams.get("token");
      if (searchToken) return searchToken;

      if (window.location.hash.includes("?")) {
        const hashParams = new URLSearchParams(window.location.hash.split("?")[1]);
        const hashToken = hashParams.get("reset_token") || hashParams.get("token");
        if (hashToken) return hashToken;
      }

      const match = window.location.href.match(/[?&](?:reset_token|token)=([a-zA-Z0-9]{6,64})/i);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  });

  const handleResetComplete = () => {
    setResetToken(null);
    if (typeof window !== "undefined") {
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete("reset_token");
        url.searchParams.delete("token");
        window.history.replaceState({}, document.title, url.pathname);
      } catch {
        window.location.search = "";
      }
    }
  };

  const handleResetCancel = () => {
    setResetToken(null);
    if (typeof window !== "undefined") {
      try {
        const url = new URL(window.location.href);
        url.searchParams.delete("reset_token");
        url.searchParams.delete("token");
        window.history.replaceState({}, document.title, url.pathname);
      } catch {
        window.location.search = "";
      }
    }
  };

  const [currentUser, setCurrentUser] = useState<UserSession | null>(() => {
    try {
      const saved = localStorage.getItem("msh_user_session");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleUpdateProducts = (updated: HolisticProduct[]) => {
    setProducts(updated);
    saveStoredProducts(updated);
  };

  const handleUpdateServices = (updated: ServiceCategory[]) => {
    setServices(updated);
    saveStoredServices(updated);
  };

  const handleOpenAdminView = () => {
    setCurrentView("admin");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const isAdmin = currentUser?.role === "admin" || currentUser?.role === "terapeuta";

  // Sincronizar suscripción push existente cuando el usuario tiene sesión iniciada
  useEffect(() => {
    if (currentUser) {
      syncExistingPushSubscription(currentUser);
    }
  }, [currentUser]);

  const handleLoginSuccess = (user: UserSession) => {
    setCurrentUser(user);
    try {
      localStorage.setItem("msh_user_session", JSON.stringify(user));
    } catch (e) {
      console.warn("Could not save session to localStorage", e);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView("home");
    try {
      localStorage.removeItem("msh_user_session");
    } catch (e) {
      console.warn("Could not remove session from localStorage", e);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSelectServiceFromCatalog = (treatment: Treatment) => {
    if (currentView !== "home") {
      setCurrentView("home");
    }
    setSelectedTreatment(treatment);
    setActiveTab("reservar");
    scrollToSection("modulo-reserva");
  };

  const handleNavClick = (tab: NavTab) => {
    if (tab === "cuenta") {
      setIsLoginModalOpen(true);
      return;
    }

    if (tab === "productos") {
      setCurrentView("products");
      setActiveTab("productos");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // Navigating to a main section
    if (currentView !== "home") {
      setCurrentView("home");
    }

    setActiveTab(tab);
    setTimeout(() => {
      switch (tab) {
        case "inicio":
          scrollToSection("top");
          break;
        case "servicios":
          scrollToSection("servicios-seccion");
          break;
        case "reservar":
          scrollToSection("modulo-reserva");
          break;
      }
    }, 50);
  };

  const handleGoToProductsLanding = () => {
    setCurrentView("products");
    setActiveTab("productos");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBackToHome = () => {
    setCurrentView("home");
    setActiveTab("inicio");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Scroll spy with requestAnimationFrame throttling for butter-smooth scrolling
  useEffect(() => {
    if (!currentUser || currentView !== "home") return;

    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollPos = window.scrollY + 220;
          const bookingEl = document.getElementById("modulo-reserva");
          const productsEl = document.getElementById("productos-seccion");
          const servicesEl = document.getElementById("servicios-seccion");

          if (bookingEl && scrollPos >= bookingEl.offsetTop) {
            setActiveTab("reservar");
          } else if (productsEl && scrollPos >= productsEl.offsetTop) {
            setActiveTab("productos");
          } else if (servicesEl && scrollPos >= servicesEl.offsetTop) {
            setActiveTab("servicios");
          } else {
            setActiveTab("inicio");
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [currentUser, currentView]);

  // ZERO GATE: If there's an active password reset token in the URL, render ResetPasswordScreen!
  if (resetToken) {
    return (
      <ResetPasswordScreen
        token={resetToken}
        onComplete={handleResetComplete}
        onCancel={handleResetCancel}
      />
    );
  }

  // FIRST GATE: If not logged in, show the LoginScreen as the first screen!
  if (!currentUser) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  // SECOND VIEW: Dedicated Products Landing Page
  if (currentView === "products") {
    return (
      <div className="bg-surface text-on-surface flex flex-col min-h-screen relative pb-20 md:pb-8">
        <ProductsLandingPage
          onBack={handleBackToHome}
          clientName={currentUser.name}
          clientPhone={currentUser.phone}
          products={products}
          isAdmin={isAdmin}
          onOpenAdmin={handleOpenAdminView}
        />

        {/* Bottom Sticky Mobile Navigation */}
        <BottomNav
          activeTab="productos"
          onTabClick={handleNavClick}
          isLoggedIn={true}
        />

        {/* Profile & Account Management Modal */}
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          currentUser={currentUser}
          onLoginSuccess={handleLoginSuccess}
          onLogout={handleLogout}
          onOpenAdmin={handleOpenAdminView}
        />
      </div>
    );
  }

  // THIRD VIEW: Dedicated Admin Panel Landing Page
  if (currentView === "admin") {
    return (
      <AdminLandingPage
        onBack={handleBackToHome}
        products={products}
        onSaveProducts={handleUpdateProducts}
        services={services}
        onSaveServices={handleUpdateServices}
        currentUser={currentUser}
      />
    );
  }

  // MAIN VIEW: Home Sanctuary & Services Page
  return (
    <div className="bg-surface text-on-surface flex flex-col min-h-screen relative selection:bg-secondary-container selection:text-on-secondary-container">
      <div id="top" />

      {/* Main Header with Login / User status */}
      <Header
        onBookClick={() => handleNavClick("reservar")}
        onProductsClick={handleGoToProductsLanding}
        currentUser={currentUser}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        onNavClick={(id) => scrollToSection(id)}
        onOpenAdmin={handleOpenAdminView}
      />

      {/* Main Content View */}
      <main className="flex-1 flex flex-col relative w-full pt-14 sm:pt-16 pb-24 md:pb-16 bg-surface">
        {/* Real-time Working Hours Alert Banner */}
        <WorkingHoursBanner onBookClick={() => handleNavClick("reservar")} />

        <div className="flex flex-col w-full text-on-surface">
          {/* Welcome greeting bar for logged in user */}
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4 pb-2">
            <div className="p-3.5 rounded-2xl bg-secondary-container/40 border border-secondary-container/60 flex items-center justify-between gap-2 text-on-secondary-container shadow-xs flex-wrap">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-primary">
                  spa
                </span>
                <span className="font-label-md text-label-md truncate">
                  Bienvenido(a), <strong className="font-semibold">{currentUser.name}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 ml-auto flex-wrap">
                <PushNotificationButton
                  currentUser={currentUser}
                  variant="compact"
                  labelIdle={isAdmin ? "Activar Alertas" : "Activar Avisos"}
                  labelActive="Avisos Activos"
                />
                {isAdmin && (
                  <button
                    onClick={handleOpenAdminView}
                    className="px-3 py-1.5 rounded-xl bg-secondary text-white font-label-sm text-xs font-bold hover:bg-secondary/90 transition-all flex items-center gap-1 shadow-2xs cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px]">admin_panel_settings</span>
                    <span>Panel Administrador</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Hero Section */}
          <Hero
            onBookClick={() => handleNavClick("reservar")}
            onExploreClick={() => handleNavClick("servicios")}
          />

          {/* Services Accordions Catalog */}
          <ServicesCatalog
            onSelectService={handleSelectServiceFromCatalog}
            categories={services}
          />

          {/* Products Banner with button sending to the dedicated landing page */}
          <ProductsSectionBanner
            onGoToProductsPage={handleGoToProductsLanding}
            products={products}
          />

          {/* About Us / Miriam Martínez Section */}
          <AboutSection />

          {/* Interactive Live 5-Step Booking Wizard */}
          <BookingWizard
            selectedTreatment={selectedTreatment}
            onTreatmentChange={setSelectedTreatment}
            currentUser={currentUser}
            treatments={services.flatMap((c) => c.treatments)}
          />

          {/* Contact and Schedule Section */}
          <ContactSection />
        </div>

        {/* Footer */}
        <Footer />
      </main>

      {/* Floating WhatsApp Action Button */}
      <FloatingWhatsApp />

      {/* Bottom Sticky Mobile Navigation */}
      <BottomNav
        activeTab={activeTab}
        onTabClick={handleNavClick}
        isLoggedIn={true}
      />

      {/* Profile & Account Management Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
        onOpenAdmin={handleOpenAdminView}
      />
    </div>
  );
}
