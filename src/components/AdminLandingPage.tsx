import React, { useState, useRef, useEffect, useCallback } from "react";
import { HolisticProduct, resetStoredProducts } from "../data/products";
import { ServiceCategory, Treatment, resetStoredServices } from "../data/services";
import { AdminProfile, getStoredAdminProfile, saveStoredAdminProfile } from "../data/adminProfile";
import {
  Booking,
  getStoredBookings,
  saveStoredBookings,
  confirmBooking,
  cancelOrReleaseBooking,
  updateStoredBooking,
  deleteStoredBooking,
} from "../data/bookings";
import { getApiUrl } from "../data/api";
import { UserSession } from "./LoginModal";
import { PushNotificationButton } from "./PushNotificationButton";

interface AdminLandingPageProps {
  onBack: () => void;
  products: HolisticProduct[];
  onSaveProducts: (updated: HolisticProduct[]) => void;
  services: ServiceCategory[];
  onSaveServices: (updated: ServiceCategory[]) => void;
  currentUser?: UserSession;
}

export const AdminLandingPage: React.FC<AdminLandingPageProps> = ({
  onBack,
  products,
  onSaveProducts,
  services,
  onSaveServices,
  currentUser,
}) => {
  // Main Tab: "products", "services", or "bookings"
  const [activeSection, setActiveSection] = useState<"products" | "services" | "bookings">("bookings");

  // Notifications
  const [notification, setNotification] = useState<{ text: string; type: "success" | "info" } | null>(null);

  const showNotification = (text: string, type: "success" | "info" = "success") => {
    setNotification({ text, type });
    setTimeout(() => setNotification(null), 3800);
  };

  // ==========================================
  // PRODUCTS STATE & ACTIONS
  // ==========================================
  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("Todos");
  const [selectedProductForView, setSelectedProductForView] = useState<HolisticProduct | null>(null);
  const [productModalMode, setProductModalMode] = useState<"none" | "create" | "edit">("none");
  const [editingProduct, setEditingProduct] = useState<HolisticProduct | null>(null);

  // Product Form Fields
  const [pName, setPName] = useState("");
  const [pCategory, setPCategory] = useState<HolisticProduct["category"]>("Cuidado Corporal");
  const [pPrice, setPPrice] = useState("15");
  const [pBadge, setPBadge] = useState("Boutique");
  const [pPresentation, setPPresentation] = useState("Frasco 100 ml");
  const [pShortDesc, setPShortDesc] = useState("");
  const [pDescription, setPDescription] = useState("");
  const [pIngredients, setPIngredients] = useState("");
  const [pBenefitsText, setPBenefitsText] = useState("");
  const [pHowToUse, setPHowToUse] = useState("");
  const [pImageBase64, setPImageBase64] = useState("");

  const productFileInputRef = useRef<HTMLInputElement>(null);

  const productCategories = [
    "Todos",
    "Cuidado Corporal",
    "Cuidado Facial",
    "Aromaterapia",
    "Herramientas",
    "Nutrición",
  ];

  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      productCategoryFilter === "Todos" || p.category === productCategoryFilter;
    const matchesSearch =
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.shortDesc.toLowerCase().includes(productSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenCreateProduct = () => {
    setEditingProduct(null);
    setPName("");
    setPCategory("Cuidado Corporal");
    setPPrice("15");
    setPBadge("Boutique");
    setPPresentation("Frasco 100 ml");
    setPShortDesc("");
    setPDescription("");
    setPIngredients("");
    setPBenefitsText("");
    setPHowToUse("");
    setPImageBase64("");
    setProductModalMode("create");
  };

  const handleOpenEditProduct = (prod: HolisticProduct) => {
    setEditingProduct(prod);
    setPName(prod.name);
    setPCategory(prod.category);
    setPPrice(prod.price.toString());
    setPBadge(prod.badge);
    setPPresentation(prod.presentation);
    setPShortDesc(prod.shortDesc);
    setPDescription(prod.description);
    setPIngredients(prod.ingredients);
    setPBenefitsText(prod.benefits.join("\n"));
    setPHowToUse(prod.howToUse);
    setPImageBase64(prod.image);
    setProductModalMode("edit");
  };

  const handleProductImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("El archivo es demasiado grande (máximo 5MB).");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (typeof event.target?.result === "string") {
          setPImageBase64(event.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProductForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) {
      alert("Por favor ingresa el nombre del producto.");
      return;
    }

    const parsedPrice = parseFloat(pPrice) || 10;
    const benefitsArray = pBenefitsText
      .split("\n")
      .map((b) => b.trim())
      .filter((b) => b.length > 0);

    if (productModalMode === "create") {
      const newProd: HolisticProduct = {
        id: "prod-" + Date.now().toString(),
        name: pName.trim(),
        category: pCategory,
        badge: pBadge.trim() || "Boutique",
        price: parsedPrice,
        presentation: pPresentation.trim() || "Envase estándar",
        shortDesc: pShortDesc.trim() || pName.trim(),
        description: pDescription.trim() || pShortDesc.trim() || pName.trim(),
        ingredients: pIngredients.trim() || "Fórmula natural y holística.",
        benefits:
          benefitsArray.length > 0
            ? benefitsArray
            : ["Resultados visibles y sensación de bienestar holístico"],
        howToUse:
          pHowToUse.trim() ||
          "Aplicar según indicaciones de la terapeuta Miriam Martínez.",
        image: pImageBase64 || "/placeholder-product.jpg",
        inStock: true,
      };

      const updated = [newProd, ...products];
      onSaveProducts(updated);
      showNotification(`¡Producto "${newProd.name}" creado con éxito!`);
    } else if (productModalMode === "edit" && editingProduct) {
      const updated = products.map((p) => {
        if (p.id === editingProduct.id) {
          return {
            ...p,
            name: pName.trim(),
            category: pCategory,
            badge: pBadge.trim() || "Boutique",
            price: parsedPrice,
            presentation: pPresentation.trim() || "Envase estándar",
            shortDesc: pShortDesc.trim() || pName.trim(),
            description: pDescription.trim() || pShortDesc.trim() || pName.trim(),
            ingredients: pIngredients.trim() || p.ingredients,
            benefits: benefitsArray.length > 0 ? benefitsArray : p.benefits,
            howToUse: pHowToUse.trim() || p.howToUse,
            image: pImageBase64 || p.image,
          };
        }
        return p;
      });

      onSaveProducts(updated);
      showNotification(`¡Producto "${pName.trim()}" actualizado correctamente!`);
    }

    setProductModalMode("none");
  };

  const handleDeleteProduct = (id: string, name: string) => {
    if (window.confirm(`¿Confirmas eliminar el producto "${name}" del catálogo?`)) {
      const updated = products.filter((p) => p.id !== id);
      onSaveProducts(updated);
      showNotification(`Producto "${name}" eliminado.`, "info");
    }
  };

  const handleToggleProductStock = (id: string) => {
    const updated = products.map((p) =>
      p.id === id ? { ...p, inStock: !p.inStock } : p
    );
    onSaveProducts(updated);
  };

  const handleResetProducts = () => {
    if (window.confirm("¿Restablecer los productos al catálogo original por defecto?")) {
      const reset = resetStoredProducts();
      onSaveProducts(reset);
      showNotification("Catálogo de productos restablecido.");
    }
  };

  // ==========================================
  // BULK PRODUCT CREATION (CART-STYLE "+")
  // ==========================================
  const [isBulkProductModalOpen, setIsBulkProductModalOpen] = useState(false);
  interface BulkProductRow {
    id: string;
    name: string;
    category: HolisticProduct["category"];
    price: string;
    presentation: string;
    inStock: boolean;
  }
  const [bulkRows, setBulkRows] = useState<BulkProductRow[]>([
    { id: "row-1", name: "", category: "Cuidado Corporal", price: "15", presentation: "Frasco 100 ml", inStock: true },
    { id: "row-2", name: "", category: "Cuidado Facial", price: "20", presentation: "Gotero 30 ml", inStock: true },
    { id: "row-3", name: "", category: "Aromaterapia", price: "12", presentation: "Roll-on 10 ml", inStock: true },
  ]);

  const handleOpenBulkProductModal = () => {
    setBulkRows([
      { id: "row-1", name: "", category: "Cuidado Corporal", price: "15", presentation: "Frasco 100 ml", inStock: true },
      { id: "row-2", name: "", category: "Cuidado Facial", price: "20", presentation: "Gotero 30 ml", inStock: true },
      { id: "row-3", name: "", category: "Aromaterapia", price: "12", presentation: "Roll-on 10 ml", inStock: true },
    ]);
    setIsBulkProductModalOpen(true);
  };

  const handleAddBulkRow = () => {
    setBulkRows((prev) => [
      ...prev,
      {
        id: "row-" + Date.now().toString() + "-" + Math.random().toString(36).substring(2, 5),
        name: "",
        category: "Cuidado Corporal",
        price: "15",
        presentation: "Envase estándar",
        inStock: true,
      },
    ]);
  };

  const handleRemoveBulkRow = (id: string) => {
    if (bulkRows.length <= 1) {
      alert("Debes mantener al menos una fila de producto.");
      return;
    }
    setBulkRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handleBulkRowChange = (id: string, field: keyof BulkProductRow, value: any) => {
    setBulkRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const handleSaveBulkProducts = (e: React.FormEvent) => {
    e.preventDefault();
    const validRows = bulkRows.filter((r) => r.name.trim().length > 0);
    if (validRows.length === 0) {
      alert("Por favor ingresa al menos el nombre de un producto.");
      return;
    }

    const newProducts: HolisticProduct[] = validRows.map((r, idx) => ({
      id: "prod-bulk-" + (Date.now() + idx).toString(),
      name: r.name.trim(),
      category: r.category,
      badge: "Boutique",
      price: parseFloat(r.price) || 10,
      presentation: r.presentation.trim() || "Envase estándar",
      shortDesc: r.name.trim(),
      description: r.name.trim() + " - Fórmula botánica y holística.",
      ingredients: "Extractos botánicos y aceites esenciales naturales.",
      benefits: ["Bienestar integral y resultados visibles"],
      howToUse: "Aplicar según indicaciones de la terapeuta Miriam Martínez.",
      image: "/placeholder-product.jpg",
      inStock: r.inStock,
    }));

    const updated = [...newProducts, ...products];
    onSaveProducts(updated);
    setIsBulkProductModalOpen(false);
    showNotification(`¡${newProducts.length} productos agregados al catálogo con éxito!`);
  };

  // ==========================================
  // BOOKINGS / CITAS STATE & ACTIONS
  // ==========================================
  const [bookings, setBookings] = useState<Booking[]>(getStoredBookings);
  const [bookingFilter, setBookingFilter] = useState<"todas" | "pendiente" | "confirmada" | "cancelada">("todas");
  const [bookingSearch, setBookingSearch] = useState("");
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [isSyncingCitas, setIsSyncingCitas] = useState(false);

  // Edit booking modal fields
  const [bDate, setBDate] = useState("");
  const [bTimeSlot, setBTimeSlot] = useState("09:00 AM");
  const [bClientName, setBClientName] = useState("");
  const [bClientPhone, setBClientPhone] = useState("");
  const [bTreatmentName, setBTreatmentName] = useState("");
  const [bStatus, setBStatus] = useState<"pendiente" | "confirmada" | "cancelada">("pendiente");
  const [bNotes, setBNotes] = useState("");

  // Sincronizar citas del backend PostgreSQL como fuente de verdad
  const syncBackendCitas = useCallback(async () => {
    setIsSyncingCitas(true);
    try {
      const res = await fetch(`${getApiUrl()}/api/citas`);
      if (res.ok) {
        const json = await res.json();
        if (json?.data && Array.isArray(json.data)) {
          const backendBookings: Booking[] = json.data.map((c: any) => {
            const rawCode = c.codigo_reserva || (c.notas && c.notas.match(/#MSH-[0-9]+/)?.[0]);
            const cleanCode = rawCode 
              ? rawCode.replace("-2026-", "-")
              : `#MSH-${(c.id || "").toString().padStart(3, "0")}`;

            let formattedDate = "";
            if (c.fecha_cita) {
              if (typeof c.fecha_cita === "string") {
                formattedDate = c.fecha_cita.split("T")[0];
              } else {
                const d = new Date(c.fecha_cita);
                formattedDate = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
              }
            }

            return {
              id: `db-${c.id}`,
              bookingCode: cleanCode,
              clientName: c.cliente_nombre || "Paciente",
              clientPhone: c.cliente_telefono || "No especificado",
              clientEmail: c.cliente_email,
              treatmentId: c.servicio_id?.toString() || "1",
              treatmentName: c.servicio_nombre || "Tratamiento Spa",
              date: formattedDate,
              timeSlot: c.hora_cita || "09:00 AM",
              price: Number(c.servicio_precio) || 30,
              deposit: Number(c.servicio_abono) || 15,
              paymentMethod: c.metodo_pago || "Pago Móvil",
              paymentRef: c.referencia_pago || "N/A",
              receiptUrl: c.comprobante_url,
              status: (c.estado as any) || "pendiente",
              notes: c.notas || "",
              createdAt: c.fecha_reserva || new Date().toISOString(),
            };
          });

          // Conservar reservas creadas offline que aún no han subido al backend
          const current = getStoredBookings();
          const localOnly = current.filter(
            (b) => !b.id.startsWith("db-") && !backendBookings.some((bk) => bk.bookingCode === b.bookingCode)
          );

          const allMerged = [...backendBookings, ...localOnly];
          saveStoredBookings(allMerged);
          setBookings(allMerged);
        }
      }
    } catch (e) {
      console.warn("Backend no disponible para sincronización de citas:", e);
    } finally {
      setIsSyncingCitas(false);
    }
  }, []);

  useEffect(() => {
    const handleUpdate = () => {
      setBookings(getStoredBookings());
    };
    window.addEventListener("msh_bookings_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);

    syncBackendCitas();

    // Auto-actualizar cada 15 segundos para recibir citas nuevas de clientes en tiempo real
    const interval = setInterval(() => {
      syncBackendCitas();
    }, 15000);

    return () => {
      window.removeEventListener("msh_bookings_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
      clearInterval(interval);
    };
  }, [syncBackendCitas]);

  // Si el usuario cambia a la pestaña de citas, sincronizar de inmediato
  useEffect(() => {
    if (activeSection === "bookings") {
      syncBackendCitas();
    }
  }, [activeSection, syncBackendCitas]);

  const pendingBookingsCount = bookings.filter((b) => b.status === "pendiente").length;

  const filteredBookings = bookings.filter((b) => {
    const matchesStatus = bookingFilter === "todas" || b.status === bookingFilter;
    const q = bookingSearch.toLowerCase();
    const codeText = (b.bookingCode || "").toLowerCase();
    const matchesSearch =
      (b.clientName && b.clientName.toLowerCase().includes(q)) ||
      codeText.includes(q) ||
      (b.clientPhone && b.clientPhone.toLowerCase().includes(q)) ||
      (b.treatmentName && b.treatmentName.toLowerCase().includes(q)) ||
      (b.paymentRef && b.paymentRef.toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  const handleConfirmReservation = async (id: string, clientName: string, date: string, time: string) => {
    // 1. Sincronizar con backend PostgreSQL
    try {
      const cleanId = id.replace(/^db-/, "");
      await fetch(`${getApiUrl()}/api/citas/${cleanId}/estado`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: "confirmada" }),
      });
    } catch (err) {
      console.warn("No se pudo actualizar estado en backend:", err);
    }

    // 2. Actualizar estado local
    const updated = confirmBooking(id);
    setBookings(updated);
    showNotification(`¡Cita confirmada para ${clientName || "el cliente"}! La hora ${time} del día ${date} ha quedado bloqueada en la web.`);
  };

  const handleReleaseOrCancelReservation = async (id: string, clientName: string) => {
    if (window.confirm(`¿Deseas deshabilitar/cancelar esta cita de "${clientName}"? El horario quedará liberado en la web para que otros clientes puedan reservar.`)) {
      // 1. Sincronizar con backend PostgreSQL
      try {
        const cleanId = id.replace(/^db-/, "");
        await fetch(`${getApiUrl()}/api/citas/${cleanId}/estado`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: "cancelada" }),
        });
      } catch (err) {
        console.warn("No se pudo actualizar estado en backend:", err);
      }

      // 2. Actualizar estado local
      const updated = cancelOrReleaseBooking(id);
      setBookings(updated);
      showNotification(`Cita deshabilitada. El horario ha quedado libre en la web.`, "info");
    }
  };

  const handleDeleteBooking = async (id: string, code: string) => {
    if (window.confirm(`¿Eliminar definitivamente la reserva ${code}?`)) {
      // 1. Eliminar permanentemente en el backend PostgreSQL
      try {
        const cleanId = id.replace(/^db-/, "");
        await fetch(`${getApiUrl()}/api/citas/${cleanId}`, {
          method: "DELETE",
        });
      } catch (err) {
        console.warn("No se pudo eliminar en backend directamente:", err);
      }

      // 2. Eliminar en el almacén local para sincronía inmediata
      const updated = deleteStoredBooking(id);
      setBookings(updated);
      showNotification(`Reserva ${code} eliminada definitivamente.`, "info");
    }
  };

  const handleOpenEditBooking = (b: Booking) => {
    setEditingBooking(b);
    setBDate(b.date);
    setBTimeSlot(b.timeSlot);
    setBClientName(b.clientName);
    setBClientPhone(b.clientPhone);
    setBTreatmentName(b.treatmentName);
    setBStatus(b.status);
    setBNotes(b.notes || "");
  };

  const handleSaveEditBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;

    // 1. Guardar cambios en el backend PostgreSQL
    try {
      const cleanId = editingBooking.id.replace(/^db-/, "");
      await fetch(`${getApiUrl()}/api/citas/${cleanId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha_cita: bDate,
          hora_cita: bTimeSlot,
          estado: bStatus,
          notas: bNotes.trim(),
        }),
      });
    } catch (err) {
      console.warn("No se pudo guardar edición en backend:", err);
    }

    // 2. Guardar en almacenamiento local
    const updated = updateStoredBooking(editingBooking.id, {
      date: bDate,
      timeSlot: bTimeSlot,
      clientName: bClientName.trim() || editingBooking.clientName,
      clientPhone: bClientPhone.trim() || editingBooking.clientPhone,
      treatmentName: bTreatmentName.trim() || editingBooking.treatmentName,
      status: bStatus,
      notes: bNotes.trim(),
    });

    setBookings(updated);
    setEditingBooking(null);
    showNotification(`¡Cita reagendada/actualizada con éxito!`);
  };

  // ==========================================
  // ADMIN PROFILE STATE & ACTIONS
  // ==========================================
  const [adminProfile, setAdminProfile] = useState<AdminProfile>(getStoredAdminProfile);
  const [isAdminProfileModalOpen, setIsAdminProfileModalOpen] = useState(false);
  const [admName, setAdmName] = useState(adminProfile.name);
  const [admTitle, setAdmTitle] = useState(adminProfile.title);
  const [admSubtitle, setAdmSubtitle] = useState(adminProfile.subtitle);
  const [admBio, setAdmBio] = useState(adminProfile.bio);
  const [admPhone, setAdmPhone] = useState(adminProfile.phone || "");
  const [admImageBase64, setAdmImageBase64] = useState(adminProfile.image);
  const adminFileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenEditAdminProfile = () => {
    setAdmName(adminProfile.name);
    setAdmTitle(adminProfile.title);
    setAdmSubtitle(adminProfile.subtitle);
    setAdmBio(adminProfile.bio);
    setAdmPhone(adminProfile.phone || "");
    setAdmImageBase64(adminProfile.image);
    setIsAdminProfileModalOpen(true);
  };

  const handleAdminImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("El archivo es demasiado grande (máximo 5MB).");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (typeof event.target?.result === "string") {
          setAdmImageBase64(event.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveAdminProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!admName.trim()) {
      alert("Por favor ingresa tu nombre de administrador o terapeuta.");
      return;
    }
    const updated: AdminProfile = {
      name: admName.trim(),
      title: admTitle.trim() || "Dirección Terapéutica",
      subtitle: admSubtitle.trim() || "Pasión por el Bienestar Integral",
      bio: admBio.trim() || adminProfile.bio,
      phone: admPhone.trim() || "+58 412-5199036",
      image: admImageBase64 || adminProfile.image,
    };
    setAdminProfile(updated);
    saveStoredAdminProfile(updated);
    setIsAdminProfileModalOpen(false);
    showNotification(`¡Perfil de ${updated.name} actualizado con éxito!`);
  };

  // ==========================================
  // AREA / CATEGORY EDITING
  // ==========================================
  const [editingArea, setEditingArea] = useState<ServiceCategory | null>(null);
  const [isAreaModalOpen, setIsAreaModalOpen] = useState(false);
  const [areaTitle, setAreaTitle] = useState("");
  const [areaSubtitle, setAreaSubtitle] = useState("");
  const [areaIcon, setAreaIcon] = useState("");
  const [areaImageBase64, setAreaImageBase64] = useState("");
  const areaFileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenEditArea = (cat: ServiceCategory) => {
    setEditingArea(cat);
    setAreaTitle(cat.title);
    setAreaSubtitle(cat.subtitle);
    setAreaIcon(cat.icon);
    setAreaImageBase64(cat.image || "");
    setIsAreaModalOpen(true);
  };

  const handleAreaImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("El archivo es demasiado grande (máximo 5MB).");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (typeof event.target?.result === "string") {
          setAreaImageBase64(event.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingArea || !areaTitle.trim()) {
      alert("Por favor ingresa el título del área.");
      return;
    }

    const updated = services.map((cat) => {
      if (cat.id === editingArea.id) {
        return {
          ...cat,
          title: areaTitle.trim(),
          subtitle: areaSubtitle.trim(),
          icon: areaIcon.trim() || cat.icon,
          image: areaImageBase64 || undefined,
        };
      }
      return cat;
    });

    onSaveServices(updated);
    setIsAreaModalOpen(false);
    showNotification(`¡Área "${areaTitle.trim()}" actualizada con éxito!`);
  };

  const handleOpenCreateServiceForArea = (categoryId: string) => {
    setEditingTreatment(null);
    setSName("");
    setSCategoryId(categoryId);
    setTargetCategoryId(categoryId);
    setSBadge("Protocolo Especializado");
    setSPrice("30");
    setSDeposit("15");
    setSDuration("60");
    setSConsistsOf("");
    setSBenefits("");
    setSIdealFor("");
    setSImageBase64("");
    setServiceModalMode("create");
  };

  // ==========================================
  // SERVICES & TREATMENTS STATE & ACTIONS
  // ==========================================
  const [serviceSearch, setServiceSearch] = useState("");
  const [serviceCategoryFilter, setServiceCategoryFilter] = useState("Todas");
  const [selectedServiceForView, setSelectedServiceForView] = useState<Treatment | null>(null);
  const [serviceModalMode, setServiceModalMode] = useState<"none" | "create" | "edit">("none");
  const [editingTreatment, setEditingTreatment] = useState<Treatment | null>(null);
  const [targetCategoryId, setTargetCategoryId] = useState<string>("accordion-area-1");

  // Service Form Fields
  const [sName, setSName] = useState("");
  const [sCategoryId, setSCategoryId] = useState("accordion-area-1");
  const [sBadge, setSBadge] = useState("Protocolo Especializado");
  const [sPrice, setSPrice] = useState("30");
  const [sDeposit, setSDeposit] = useState("15");
  const [sDuration, setSDuration] = useState("60");
  const [sConsistsOf, setSConsistsOf] = useState("");
  const [sBenefits, setSBenefits] = useState("");
  const [sIdealFor, setSIdealFor] = useState("");
  const [sImageBase64, setSImageBase64] = useState("");

  const serviceFileInputRef = useRef<HTMLInputElement>(null);

  const allTreatmentsFlat: { treatment: Treatment; categoryTitle: string; categoryId: string }[] =
    services.flatMap((cat) =>
      cat.treatments.map((t) => ({
        treatment: t,
        categoryTitle: cat.title,
        categoryId: cat.id,
      }))
    );

  const handleOpenCreateService = () => {
    setEditingTreatment(null);
    setSName("");
    setSCategoryId(services[0]?.id || "accordion-area-1");
    setSBadge("Protocolo Especializado");
    setSPrice("30");
    setSDeposit("15");
    setSDuration("60");
    setSConsistsOf("");
    setSBenefits("");
    setSIdealFor("");
    setSImageBase64("");
    setServiceModalMode("create");
  };

  const handleOpenEditService = (t: Treatment, catId: string) => {
    setEditingTreatment(t);
    setTargetCategoryId(catId);
    setSCategoryId(catId);
    setSName(t.name);
    setSBadge(t.badge);
    setSPrice(t.price.toString());
    setSDeposit(t.deposit.toString());
    setSDuration(t.duration.toString());
    setSConsistsOf(t.consistsOf);
    setSBenefits(t.benefits);
    setSIdealFor(t.idealFor || "");
    setSImageBase64(t.image || "");
    setServiceModalMode("edit");
  };

  const handleServicePriceChange = (val: string) => {
    setSPrice(val);
    const num = parseFloat(val);
    if (!isNaN(num)) {
      setSDeposit((num / 2).toString());
    }
  };

  const handleServiceImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("El archivo es demasiado grande (máximo 5MB).");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (typeof event.target?.result === "string") {
          setSImageBase64(event.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveServiceForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim()) {
      alert("Por favor ingresa el nombre del servicio o terapia.");
      return;
    }

    const priceNum = parseFloat(sPrice) || 20;
    const depositNum = parseFloat(sDeposit) || priceNum / 2;
    const durationNum = parseInt(sDuration, 10) || 60;

    const currentCat = services.find((c) => c.id === sCategoryId);
    const catTitle = currentCat ? currentCat.title : "Área Terapias Especializadas & Bienestar";

    if (serviceModalMode === "create") {
      const newTreatment: Treatment = {
        id: "serv-" + Date.now().toString(),
        name: sName.trim(),
        category: catTitle,
        badge: sBadge.trim() || "Especializado",
        price: priceNum,
        deposit: depositNum,
        duration: durationNum,
        consistsOf: sConsistsOf.trim() || "Protocolo personalizado por profesional certificado.",
        benefits: sBenefits.trim() || "Alivio, revitalización y equilibrio integral.",
        idealFor: sIdealFor.trim() || "Personas en búsqueda de alivio y salud integrativa.",
        image: sImageBase64 || undefined,
      };

      const updated = services.map((cat) => {
        if (cat.id === sCategoryId) {
          return {
            ...cat,
            treatments: [...cat.treatments, newTreatment],
          };
        }
        return cat;
      });

      onSaveServices(updated);
      showNotification(`¡Servicio "${newTreatment.name}" agregado a ${catTitle}!`);
    } else if (serviceModalMode === "edit" && editingTreatment) {
      // May have changed category or remained in targetCategoryId
      let updated = services.map((cat) => {
        // Remove from old category if moving
        if (cat.id === targetCategoryId && targetCategoryId !== sCategoryId) {
          return {
            ...cat,
            treatments: cat.treatments.filter((t) => t.id !== editingTreatment.id),
          };
        }
        return cat;
      });

      const updatedTreatment: Treatment = {
        ...editingTreatment,
        name: sName.trim(),
        category: catTitle,
        badge: sBadge.trim() || "Especializado",
        price: priceNum,
        deposit: depositNum,
        duration: durationNum,
        consistsOf: sConsistsOf.trim() || editingTreatment.consistsOf,
        benefits: sBenefits.trim() || editingTreatment.benefits,
        idealFor: sIdealFor.trim() || editingTreatment.idealFor,
        image: sImageBase64 || undefined,
      };

      updated = updated.map((cat) => {
        if (cat.id === sCategoryId) {
          const exists = cat.treatments.some((t) => t.id === editingTreatment.id);
          if (exists) {
            return {
              ...cat,
              treatments: cat.treatments.map((t) =>
                t.id === editingTreatment.id ? updatedTreatment : t
              ),
            };
          } else {
            return {
              ...cat,
              treatments: [...cat.treatments, updatedTreatment],
            };
          }
        }
        return cat;
      });

      onSaveServices(updated);
      showNotification(`¡Servicio "${sName.trim()}" actualizado con éxito!`);
    }

    setServiceModalMode("none");
  };

  const handleDeleteService = (treatmentId: string, treatmentName: string) => {
    if (window.confirm(`¿Confirmas eliminar el servicio "${treatmentName}"?`)) {
      const updated = services.map((cat) => ({
        ...cat,
        treatments: cat.treatments.filter((t) => t.id !== treatmentId),
      }));
      onSaveServices(updated);
      showNotification(`Servicio "${treatmentName}" eliminado.`, "info");
    }
  };

  const handleResetServices = () => {
    if (window.confirm("¿Restablecer los servicios y terapias al catálogo original por defecto?")) {
      const reset = resetStoredServices();
      onSaveServices(reset);
      showNotification("Servicios restablecidos al catálogo original.");
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col selection:bg-secondary-container selection:text-on-secondary-container">
      {/* Top Notification Toast */}
      {notification && (
        <div
          className={`fixed top-4 right-4 z-50 px-5 py-3 rounded-2xl shadow-lg border flex items-center gap-3 animate-fade-in ${
            notification.type === "success"
              ? "bg-secondary text-white border-secondary/80"
              : "bg-surface-container-highest text-primary border-outline-variant"
          }`}
        >
          <span className="material-symbols-outlined text-[22px]">
            {notification.type === "success" ? "check_circle" : "info"}
          </span>
          <span className="font-label-md font-semibold text-sm">{notification.text}</span>
        </div>
      )}

      {/* Main Admin Header */}
      <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-xl border-b border-outline-variant/30 shadow-xs">
        <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 max-w-7xl mx-auto">
          {/* Back Button */}
          <button
            onClick={onBack}
            className="h-10 px-3.5 sm:px-4 rounded-full bg-surface-container text-primary hover:bg-surface-variant font-label-md text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 shadow-2xs"
          >
            <span className="material-symbols-outlined text-[19px]">arrow_back</span>
            <span>Volver <span className="hidden sm:inline">al Portal</span></span>
          </button>

          {/* Center Title & Logo */}
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/logo.jpg"
              alt="Logo Mi Spa Holístico"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover shadow-xs border border-secondary-container/80 shrink-0"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-headline-sm text-base sm:text-lg text-primary tracking-tight font-bold truncate">
                Panel de Administración
              </span>
              <span className="hidden sm:block text-[11px] text-on-surface-variant tracking-wider uppercase">
                Mi Spa Holístico • Control General
              </span>
            </div>
          </div>

          {/* Admin User Badge / Profile Edit Action */}
          <button
            onClick={handleOpenEditAdminProfile}
            className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-2xl bg-surface-container hover:bg-surface-variant border border-outline-variant/30 transition-all cursor-pointer group shadow-2xs"
            title="Editar información y fotografía del administrador"
            type="button"
          >
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border border-secondary/40 shrink-0 shadow-2xs bg-secondary-container">
              <img
                src={adminProfile.image}
                alt={adminProfile.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="material-symbols-outlined text-[13px] text-white">edit</span>
              </div>
            </div>
            <div className="hidden sm:flex flex-col items-start text-left min-w-0">
              <span className="font-label-sm text-xs font-bold text-primary truncate max-w-[130px] group-hover:text-secondary transition-colors">
                {adminProfile.name}
              </span>
              <span className="text-[10px] text-secondary font-semibold flex items-center gap-0.5">
                <span>Editar Foto & Datos</span>
                <span className="material-symbols-outlined text-[12px]">edit</span>
              </span>
            </div>
          </button>
        </div>

        {/* Tab Selector: Products vs Services vs Bookings */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-outline-variant/20">
          <div className="flex items-center gap-2 sm:gap-4 py-2 overflow-x-auto">
            <button
              onClick={() => setActiveSection("products")}
              className={`px-4 py-2 rounded-xl font-label-md text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                activeSection === "products"
                  ? "bg-primary text-on-primary shadow-xs"
                  : "bg-surface-container text-on-surface-variant hover:text-primary hover:bg-surface-variant"
              }`}
            >
              <span className="material-symbols-outlined text-[19px]">storefront</span>
              <span>Productos Boutique</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  activeSection === "products"
                    ? "bg-white/20 text-white"
                    : "bg-surface-container-highest text-on-surface"
                }`}
              >
                {products.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection("services")}
              className={`px-4 py-2 rounded-xl font-label-md text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                activeSection === "services"
                  ? "bg-primary text-on-primary shadow-xs"
                  : "bg-surface-container text-on-surface-variant hover:text-primary hover:bg-surface-variant"
              }`}
            >
              <span className="material-symbols-outlined text-[19px]">spa</span>
              <span>Servicios &amp; Terapias</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  activeSection === "services"
                    ? "bg-white/20 text-white"
                    : "bg-surface-container-highest text-on-surface"
                }`}
              >
                {allTreatmentsFlat.length}
              </span>
            </button>

            <button
              onClick={() => setActiveSection("bookings")}
              className={`px-4 py-2 rounded-xl font-label-md text-sm font-bold flex items-center gap-2 transition-all cursor-pointer shrink-0 ${
                activeSection === "bookings"
                  ? "bg-primary text-on-primary shadow-xs"
                  : "bg-surface-container text-on-surface-variant hover:text-primary hover:bg-surface-variant"
              }`}
            >
              <span className="material-symbols-outlined text-[19px]">calendar_month</span>
              <span>Citas &amp; Reservas</span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  activeSection === "bookings"
                    ? "bg-white/20 text-white"
                    : pendingBookingsCount > 0
                    ? "bg-amber-500 text-white animate-pulse"
                    : "bg-surface-container-highest text-on-surface"
                }`}
              >
                {pendingBookingsCount > 0 ? `${pendingBookingsCount} Pendiente${pendingBookingsCount > 1 ? "s" : ""}` : bookings.length}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* ========================================================= */}
        {/* SECTION 1: PRODUCT MANAGEMENT */}
        {/* ========================================================= */}
        {activeSection === "products" && (
          <div className="flex flex-col gap-6 animate-fade-in">
            {/* Header / Action Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-container-low p-4 sm:p-5 rounded-3xl border border-outline-variant/30 shadow-xs">
              <div>
                <h1 className="text-2xl sm:text-3xl font-['Playfair_Display'] text-primary font-bold">
                  Catálogo de Productos
                </h1>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                  Agrega, edita y administra los productos botánicos, homeopáticos y herramientas del spa.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={handleResetProducts}
                  className="px-3.5 py-2 rounded-xl bg-surface-container text-on-surface-variant hover:text-error hover:bg-error-container/40 font-label-sm text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Restablecer productos originales"
                >
                  <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                  <span>Restablecer</span>
                </button>

                {/* Cart-style "+" button for adding multiple products at once */}
                <button
                  onClick={handleOpenBulkProductModal}
                  className="px-3.5 py-2.5 rounded-xl bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80 active:scale-95 font-label-md text-sm font-bold shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer border border-secondary-container/80"
                  title="Carga rápida múltiple: añade varios productos a la vez"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[20px]">add_shopping_cart</span>
                  <span className="hidden sm:inline">Varios a la vez</span>
                  <span className="text-[11px] bg-primary text-white px-1.5 py-0.2 rounded-full font-bold">+</span>
                </button>

                <button
                  onClick={handleOpenCreateProduct}
                  className="px-4 py-2.5 rounded-xl bg-secondary text-white hover:bg-secondary/90 active:scale-95 font-label-md text-sm font-bold shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">add_circle</span>
                  <span>Nuevo Producto</span>
                </button>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3.5 top-3 pointer-events-none">
                  search
                </span>
                <input
                  type="text"
                  placeholder="Buscar producto por nombre o ingrediente..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                />
                {productSearch && (
                  <button
                    onClick={() => setProductSearch("")}
                    className="absolute right-3 top-3 text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                )}
              </div>

              {/* Category Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {productCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setProductCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      productCategoryFilter === cat
                        ? "bg-primary text-on-primary shadow-2xs"
                        : "bg-surface-container text-on-surface-variant hover:bg-surface-variant"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Products Grid */}
            {filteredProducts.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-surface-container-low border border-outline-variant/20 flex flex-col items-center justify-center">
                <span className="material-symbols-outlined text-5xl text-on-surface-variant/40 mb-2">
                  inventory_2
                </span>
                <p className="text-base font-semibold text-primary">No se encontraron productos</p>
                <p className="text-xs text-on-surface-variant mt-1">
                  Intenta cambiar el término de búsqueda o agrega un nuevo producto.
                </p>
                <button
                  onClick={handleOpenCreateProduct}
                  className="mt-4 px-4 py-2 rounded-xl bg-secondary text-white text-xs font-bold hover:bg-secondary/90 transition-all cursor-pointer"
                >
                  + Agregar Producto
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col justify-between bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-xs hover:shadow-md transition-all overflow-hidden group"
                  >
                    {/* Thumbnail Image */}
                    <div className="relative h-44 w-full bg-surface-container-low overflow-hidden">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          // Fallback to placeholder if broken
                          (e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1608248597359-269c279c7482?auto=format&fit=crop&w=400&q=80";
                        }}
                      />
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded-full bg-primary/90 text-on-primary text-[11px] font-bold shadow-2xs backdrop-blur-xs">
                          {p.badge}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold shadow-2xs">
                          {p.category}
                        </span>
                      </div>
                      <div className="absolute top-2.5 right-2.5">
                        <button
                          onClick={() => handleToggleProductStock(p.id)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-2xs cursor-pointer transition-all ${
                            p.inStock
                              ? "bg-secondary text-white"
                              : "bg-error text-on-error"
                          }`}
                          title="Toca para cambiar estado de stock"
                        >
                          {p.inStock ? "Disponible" : "Agotado"}
                        </button>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-baseline justify-between gap-2 mb-1.5">
                          <span className="text-xs text-on-surface-variant font-medium">
                            {p.presentation}
                          </span>
                          <span className="text-base font-bold text-primary font-headline-sm">
                            €{p.price.toFixed(2)}
                          </span>
                        </div>
                        <h3 className="font-headline-sm text-sm sm:text-base text-primary font-bold line-clamp-2 leading-snug">
                          {p.name}
                        </h3>
                        <p className="text-xs text-on-surface-variant line-clamp-2 mt-1.5 leading-relaxed">
                          {p.shortDesc}
                        </p>
                      </div>

                      {/* Action Buttons Row */}
                      <div className="pt-4 border-t border-outline-variant/20 flex items-center justify-between gap-1.5 mt-3">
                        {/* View Details */}
                        <button
                          onClick={() => setSelectedProductForView(p)}
                          className="flex-1 py-1.5 px-2 rounded-lg bg-surface-container hover:bg-surface-variant text-primary text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                          title="Ver detalles completos del producto"
                        >
                          <span className="material-symbols-outlined text-[15px]">visibility</span>
                          <span>Detalles</span>
                        </button>

                        {/* Edit */}
                        <button
                          onClick={() => handleOpenEditProduct(p)}
                          className="py-1.5 px-2.5 rounded-lg bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80 text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                          title="Editar producto y foto"
                        >
                          <span className="material-symbols-outlined text-[15px]">edit</span>
                          <span>Editar</span>
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/50 transition-all cursor-pointer"
                          title="Eliminar producto"
                        >
                          <span className="material-symbols-outlined text-[17px]">delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 2: SERVICES & TREATMENTS MANAGEMENT */}
        {/* ========================================================= */}
        {activeSection === "services" && (
          <div className="flex flex-col gap-6 animate-fade-in">
            {/* Header / Action Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-container-low p-4 sm:p-5 rounded-3xl border border-outline-variant/30 shadow-xs">
              <div>
                <h1 className="text-2xl sm:text-3xl font-['Playfair_Display'] text-primary font-bold">
                  Catálogo de Terapias y Servicios
                </h1>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                  Administra los rituales, curaciones, masajes y terapias mostradas en el portal principal y en el sistema de reservas.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={handleResetServices}
                  className="px-3.5 py-2 rounded-xl bg-surface-container text-on-surface-variant hover:text-error hover:bg-error-container/40 font-label-sm text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer"
                  title="Restablecer servicios por defecto"
                >
                  <span className="material-symbols-outlined text-[16px]">restart_alt</span>
                  <span>Restablecer</span>
                </button>

                <button
                  onClick={handleOpenCreateService}
                  className="px-4 py-2.5 rounded-xl bg-secondary text-white hover:bg-secondary/90 active:scale-95 font-label-md text-sm font-bold shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">add_circle</span>
                  <span>Nuevo Servicio</span>
                </button>
              </div>
            </div>

            {/* Search and Area Filters */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3.5 top-3 pointer-events-none">
                  search
                </span>
                <input
                  type="text"
                  placeholder="Buscar servicio o terapia..."
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                />
                {serviceSearch && (
                  <button
                    onClick={() => setServiceSearch("")}
                    className="absolute right-3 top-3 text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                )}
              </div>

              {/* Area Filters */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                <button
                  onClick={() => setServiceCategoryFilter("Todas")}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    serviceCategoryFilter === "Todas"
                      ? "bg-primary text-on-primary shadow-2xs"
                      : "bg-surface-container text-on-surface-variant hover:bg-surface-variant"
                  }`}
                >
                  Todas las Áreas
                </button>
                {services.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setServiceCategoryFilter(cat.title)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      serviceCategoryFilter === cat.title
                        ? "bg-primary text-on-primary shadow-2xs"
                        : "bg-surface-container text-on-surface-variant hover:bg-surface-variant"
                    }`}
                  >
                    {cat.title}
                  </button>
                ))}
              </div>
            </div>

            {/* The 3 Service Areas Display */}
            {(() => {
              const categoriesToDisplay = services.filter((cat) => {
                if (serviceCategoryFilter === "Todas") return true;
                return cat.title === serviceCategoryFilter;
              });

              if (categoriesToDisplay.length === 0) {
                return (
                  <div className="p-12 text-center rounded-3xl bg-surface-container-low border border-outline-variant/20 flex flex-col items-center justify-center">
                    <span className="material-symbols-outlined text-5xl text-on-surface-variant/40 mb-2">
                      spa
                    </span>
                    <p className="text-base font-semibold text-primary">No se encontraron áreas</p>
                    <button
                      onClick={handleResetServices}
                      className="mt-4 px-4 py-2 rounded-xl bg-secondary text-white text-xs font-bold hover:bg-secondary/90 transition-all cursor-pointer"
                    >
                      Restablecer Áreas
                    </button>
                  </div>
                );
              }

              return (
                <div className="flex flex-col gap-6">
                  {categoriesToDisplay.map((cat) => {
                    const areaTreatments = cat.treatments.filter((t) => {
                      if (!serviceSearch.trim()) return true;
                      const q = serviceSearch.toLowerCase();
                      return (
                        t.name.toLowerCase().includes(q) ||
                        t.badge.toLowerCase().includes(q) ||
                        t.consistsOf.toLowerCase().includes(q)
                      );
                    });

                    return (
                      <div
                        key={cat.id}
                        className="rounded-3xl bg-surface-container-low border border-outline-variant/30 overflow-hidden shadow-xs p-5 sm:p-6 flex flex-col gap-5"
                      >
                        {/* Area Header Banner & Action Controls */}
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-outline-variant/20">
                          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                            {/* Area Photo Thumbnail if set, or Icon */}
                            {cat.image ? (
                              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden shrink-0 border border-secondary/30 shadow-xs group bg-surface-container">
                                <img
                                  src={cat.image}
                                  alt={cat.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              </div>
                            ) : (
                              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0 shadow-xs">
                                <span className="material-symbols-outlined text-[28px] text-primary">
                                  {cat.icon || "spa"}
                                </span>
                              </div>
                            )}

                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h2 className="text-xl sm:text-2xl font-bold text-primary tracking-tight font-headline-sm">
                                  {cat.title}
                                </h2>
                                <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-bold text-xs">
                                  {cat.treatments.length} {cat.treatments.length === 1 ? "Servicio" : "Servicios"}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5 max-w-2xl">
                                {cat.subtitle}
                              </p>
                            </div>
                          </div>

                          {/* Area Action Buttons */}
                          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap shrink-0">
                            <button
                              onClick={() => handleOpenEditArea(cat)}
                              className="px-3.5 py-2 rounded-xl bg-surface-container hover:bg-surface-variant border border-outline-variant/40 text-primary font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                              title={`Editar información y foto de ${cat.title}`}
                              type="button"
                            >
                              <span className="material-symbols-outlined text-[17px] text-secondary">edit</span>
                              <span>Editar Área &amp; Foto</span>
                            </button>

                            <button
                              onClick={() => handleOpenCreateServiceForArea(cat.id)}
                              className="px-3.5 py-2 rounded-xl bg-secondary text-white hover:bg-secondary/90 font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
                              title={`Agregar nuevo servicio a ${cat.title}`}
                              type="button"
                            >
                              <span className="material-symbols-outlined text-[17px]">add_circle</span>
                              <span>+ Agregar Servicio</span>
                            </button>
                          </div>
                        </div>

                        {/* Treatments in this Area */}
                        {areaTreatments.length === 0 ? (
                          <div className="p-8 text-center rounded-2xl bg-surface-container-lowest border border-dashed border-outline-variant/40 flex flex-col items-center justify-center">
                            <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-1">
                              spa
                            </span>
                            <p className="text-sm font-semibold text-primary">
                              {serviceSearch ? "No hay servicios en esta área que coincidan con la búsqueda." : "No hay tratamientos registrados en esta área."}
                            </p>
                            <button
                              onClick={() => handleOpenCreateServiceForArea(cat.id)}
                              className="mt-3 px-3.5 py-1.5 rounded-xl bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-[16px]">add</span>
                              <span>Agregar Servicio a esta Área</span>
                            </button>
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                            {areaTreatments.map((t) => (
                              <div
                                key={t.id}
                                className="flex flex-col justify-between bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-xs hover:shadow-md transition-all overflow-hidden group"
                              >
                                {/* Service Header / Thumbnail */}
                                {t.image ? (
                                  <div className="relative h-44 w-full bg-surface-container-low overflow-hidden">
                                    <img
                                      src={t.image}
                                      alt={t.name}
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                    <div className="absolute top-2.5 left-2.5">
                                      <span className="px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-bold shadow-2xs">
                                        {t.badge}
                                      </span>
                                    </div>
                                    <div className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-black/60 text-white text-[11px] font-bold backdrop-blur-xs flex items-center gap-1">
                                      <span className="material-symbols-outlined text-[13px]">schedule</span>
                                      <span>{t.duration} min</span>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="p-4 bg-secondary-container/40 border-b border-outline-variant/20 flex items-center justify-between">
                                    <span className="px-2 py-0.5 rounded-md bg-secondary-container text-on-secondary-container text-xs font-bold">
                                      {t.badge}
                                    </span>
                                    <div className="flex items-center gap-1 text-xs text-primary font-semibold">
                                      <span className="material-symbols-outlined text-[15px]">schedule</span>
                                      <span>{t.duration} min</span>
                                    </div>
                                  </div>
                                )}

                                {/* Content */}
                                <div className="p-4 flex-1 flex flex-col justify-between">
                                  <div>
                                    <h3 className="font-headline-sm text-base text-primary font-bold line-clamp-2">
                                      {t.name}
                                    </h3>
                                    <p className="text-xs text-on-surface-variant line-clamp-2 mt-1.5 leading-relaxed">
                                      {t.consistsOf}
                                    </p>

                                    <div className="mt-3 flex items-center justify-between p-2.5 rounded-xl bg-surface-container-low">
                                      <div className="flex flex-col">
                                        <span className="text-[10px] text-on-surface-variant uppercase">Inversión</span>
                                        <span className="text-base font-bold text-primary font-headline-sm">
                                          €{t.price.toFixed(2)}
                                        </span>
                                      </div>
                                      <div className="flex flex-col items-end">
                                        <span className="text-[10px] text-on-surface-variant uppercase">Abono 50%</span>
                                        <span className="text-xs font-bold text-secondary">
                                          €{t.deposit.toFixed(2)}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Action Buttons */}
                                  <div className="pt-3.5 border-t border-outline-variant/20 flex items-center justify-between gap-1.5 mt-3">
                                    {/* View Details */}
                                    <button
                                      onClick={() => setSelectedServiceForView(t)}
                                      className="flex-1 py-1.5 px-2 rounded-lg bg-surface-container hover:bg-surface-variant text-primary text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                                      title="Ver detalles del tratamiento"
                                      type="button"
                                    >
                                      <span className="material-symbols-outlined text-[15px]">visibility</span>
                                      <span>Detalles</span>
                                    </button>

                                    {/* Edit */}
                                    <button
                                      onClick={() => handleOpenEditService(t, cat.id)}
                                      className="py-1.5 px-2.5 rounded-lg bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80 text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                                      title="Editar información y foto del servicio"
                                      type="button"
                                    >
                                      <span className="material-symbols-outlined text-[15px]">edit</span>
                                      <span>Editar</span>
                                    </button>

                                    {/* Delete */}
                                    <button
                                      onClick={() => handleDeleteService(t.id, t.name)}
                                      className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/50 transition-all cursor-pointer"
                                      title="Eliminar servicio"
                                      type="button"
                                    >
                                      <span className="material-symbols-outlined text-[17px]">delete</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 3: BOOKINGS & APPOINTMENTS MANAGEMENT */}
        {/* ========================================================= */}
        {activeSection === "bookings" && (
          <div className="flex flex-col gap-6 animate-fade-in">
            {/* Header / Action Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-container-low p-4 sm:p-5 rounded-3xl border border-outline-variant/30 shadow-xs">
              <div>
                <h1 className="text-2xl sm:text-3xl font-['Playfair_Display'] text-primary font-bold">
                  Gestión de Citas &amp; Agenda de Reservas
                </h1>
                <p className="text-xs sm:text-sm text-on-surface-variant mt-1">
                  Revisa las reservas de los pacientes. Pulsa la <strong>flecha hacia arriba</strong> para confirmar y bloquear la hora en la web, o edita la fecha y horario para reagendar.
                </p>
              </div>

              {/* Status Counters */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="px-3.5 py-2 rounded-2xl bg-surface-container border border-outline-variant/30 flex items-center gap-2 text-xs">
                  <span className="text-on-surface-variant font-medium">Total Citas:</span>
                  <span className="font-bold text-primary">{bookings.length}</span>
                </div>
                <div className="px-3.5 py-2 rounded-2xl bg-amber-100 border border-amber-300 flex items-center gap-2 text-xs text-amber-900">
                  <span className="material-symbols-outlined text-[16px] text-amber-700">hourglass_top</span>
                  <span className="font-medium">Pendientes:</span>
                  <span className="font-bold">{pendingBookingsCount}</span>
                </div>
                <div className="px-3.5 py-2 rounded-2xl bg-sky-100 border border-sky-300 flex items-center gap-2 text-xs text-sky-900">
                  <span className="material-symbols-outlined text-[16px] text-primary">lock</span>
                  <span className="font-medium">Confirmadas / Bloqueadas:</span>
                  <span className="font-bold">{bookings.filter((b) => b.status === "confirmada").length}</span>
                </div>
                <button
                  onClick={() => syncBackendCitas()}
                  disabled={isSyncingCitas}
                  className="px-3.5 py-2 rounded-2xl bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer active:scale-95"
                  title="Sincronizar citas con la base de datos en tiempo real"
                >
                  <span className={`material-symbols-outlined text-[16px] ${isSyncingCitas ? "animate-spin" : ""}`}>
                    sync
                  </span>
                  <span>{isSyncingCitas ? "Sincronizando..." : "Actualizar"}</span>
                </button>
                {currentUser && (
                  <PushNotificationButton
                    currentUser={currentUser}
                    variant="compact"
                    labelIdle="Activar Alertas"
                    labelActive="Alertas Activas"
                    onStatusMessage={showNotification}
                  />
                )}
              </div>
            </div>

            {/* Search & Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant absolute left-3.5 top-3 pointer-events-none">
                  search
                </span>
                <input
                  type="text"
                  placeholder="Buscar por cliente, teléfono, código (#MSH...) o servicio..."
                  value={bookingSearch}
                  onChange={(e) => setBookingSearch(e.target.value)}
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary shadow-xs"
                />
                {bookingSearch && (
                  <button
                    onClick={() => setBookingSearch("")}
                    className="absolute right-3 top-3 text-on-surface-variant hover:text-on-surface cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>
                )}
              </div>

              {/* Status Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                <button
                  onClick={() => setBookingFilter("todas")}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    bookingFilter === "todas"
                      ? "bg-primary text-on-primary shadow-2xs"
                      : "bg-surface-container text-on-surface-variant hover:bg-surface-variant"
                  }`}
                >
                  Todas ({bookings.length})
                </button>
                <button
                  onClick={() => setBookingFilter("pendiente")}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    bookingFilter === "pendiente"
                      ? "bg-amber-600 text-white shadow-2xs"
                      : "bg-surface-container text-on-surface-variant hover:bg-surface-variant"
                  }`}
                >
                  Pendientes ({bookings.filter((b) => b.status === "pendiente").length})
                </button>
                <button
                  onClick={() => setBookingFilter("confirmada")}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    bookingFilter === "confirmada"
                      ? "bg-primary text-on-primary shadow-2xs"
                      : "bg-surface-container text-on-surface-variant hover:bg-surface-variant"
                  }`}
                >
                  Confirmadas ({bookings.filter((b) => b.status === "confirmada").length})
                </button>
                <button
                  onClick={() => setBookingFilter("cancelada")}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    bookingFilter === "cancelada"
                      ? "bg-on-surface-variant text-white shadow-2xs"
                      : "bg-surface-container text-on-surface-variant hover:bg-surface-variant"
                  }`}
                >
                  Deshabilitadas ({bookings.filter((b) => b.status === "cancelada").length})
                </button>
              </div>
            </div>

            {/* Bookings List */}
            {filteredBookings.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-surface-container-low border border-outline-variant/20 flex flex-col items-center justify-center">
                <span className="material-symbols-outlined text-5xl text-on-surface-variant/40 mb-2">
                  event_busy
                </span>
                <p className="text-base font-semibold text-primary">No se encontraron reservas</p>
                <p className="text-xs text-on-surface-variant mt-1">
                  {bookingSearch
                    ? "No hay citas que coincidan con la búsqueda."
                    : "No hay reservas registradas en este estado."}
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filteredBookings.map((b) => {
                  const isConfirmed = b.status === "confirmada";
                  const isPending = b.status === "pendiente";
                  const cleanPhone = b.clientPhone ? b.clientPhone.replace(/\D/g, "") : "";
                  const waUrl = cleanPhone
                    ? `https://wa.me/${cleanPhone.startsWith("58") ? cleanPhone : `58${cleanPhone.replace(/^0/, "")}`}?text=${encodeURIComponent(
                        `¡Hola ${b.clientName}! Te escribo de Mi Spa Holístico respecto a tu reserva ${b.bookingCode} para el ${b.date} a las ${b.timeSlot}.`
                      )}`
                    : null;

                  return (
                    <div
                      key={b.id}
                      className={`p-5 rounded-3xl border transition-all flex flex-col gap-4 bg-surface-container-lowest shadow-xs ${
                        isConfirmed
                          ? "border-primary/40 bg-sky-50/40"
                          : isPending
                          ? "border-amber-300/80 bg-amber-50/30"
                          : "border-outline-variant/30 opacity-75"
                      }`}
                    >
                      {/* Top Header: Code, Status & Date */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-outline-variant/20">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/25 text-primary shadow-2xs">
                            <span className="text-[10px] font-extrabold uppercase tracking-widest text-primary/70">Código:</span>
                            <span className="font-mono text-sm sm:text-base font-extrabold tracking-wide">
                              {b.bookingCode || `#MSH-${(b.id || "").replace(/\D/g, "").slice(-3) || "885"}`}
                            </span>
                          </div>
                          {/* Status Badge */}
                          {isConfirmed ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-sky-100 text-primary border border-primary/20">
                              <span className="material-symbols-outlined text-[15px]">lock</span>
                              <span>Confirmada • Horario Bloqueado en Web</span>
                            </span>
                          ) : isPending ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
                              <span className="material-symbols-outlined text-[15px]">hourglass_top</span>
                              <span>Pendiente de Confirmar</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-surface-container text-on-surface-variant border border-outline-variant/30">
                              <span className="material-symbols-outlined text-[15px]">event_busy</span>
                              <span>Deshabilitada / Cancelada (Horario Libre)</span>
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-on-surface-variant">
                          Registrada: {new Date(b.createdAt).toLocaleDateString()} a las{" "}
                          {new Date(b.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>

                      {/* Main Details Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        {/* 1. Client info */}
                        <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">person</span>
                            <span>Datos del Paciente</span>
                          </span>
                          <span className="font-bold text-primary text-base">{b.clientName}</span>
                          <div className="flex items-center gap-2 flex-wrap mt-0.5">
                            <span className="text-xs text-on-surface-variant flex items-center gap-1">
                              <span className="material-symbols-outlined text-[14px]">phone</span>
                              <span>{b.clientPhone}</span>
                            </span>
                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold hover:bg-emerald-700 transition-colors flex items-center gap-1"
                                title="Abrir WhatsApp con el paciente"
                              >
                                <span className="material-symbols-outlined text-[12px]">chat</span>
                                <span>WhatsApp</span>
                              </a>
                            )}
                          </div>
                          {b.clientEmail && (
                            <span className="text-xs text-on-surface-variant truncate">
                              ✉️ {b.clientEmail}
                            </span>
                          )}
                        </div>

                        {/* 2. Treatment & Schedule */}
                        <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">spa</span>
                            <span>Tratamiento &amp; Horario</span>
                          </span>
                          <span className="font-bold text-primary truncate" title={b.treatmentName}>
                            {b.treatmentName}
                          </span>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="px-2.5 py-1 rounded-xl bg-surface-container text-primary font-bold text-xs flex items-center gap-1 border border-outline-variant/30">
                              <span className="material-symbols-outlined text-[15px]">calendar_today</span>
                              <span>{b.date}</span>
                            </span>
                            <span className="px-2.5 py-1 rounded-xl bg-secondary-container text-on-secondary-container font-bold text-xs flex items-center gap-1">
                              <span className="material-symbols-outlined text-[15px]">schedule</span>
                              <span>{b.timeSlot}</span>
                            </span>
                          </div>
                          <div className="text-xs text-on-surface-variant mt-1 flex items-center gap-2">
                            <span>Total: <strong>€{b.price.toFixed(2)}</strong></span>
                            <span>•</span>
                            <span className="text-secondary font-bold">Abono 50%: €{b.deposit.toFixed(2)}</span>
                          </div>
                        </div>

                        {/* 3. Payment & Notes */}
                        <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/20 flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-secondary uppercase tracking-wider flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">receipt_long</span>
                            <span>Pago &amp; Referencia</span>
                          </span>
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-on-surface-variant">Método:</span>
                            <span className="font-bold text-primary">{b.paymentMethod || "Pago Móvil"}</span>
                          </div>
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-on-surface-variant">Referencia:</span>
                            <span className="font-mono font-bold text-primary">{b.paymentRef}</span>
                          </div>
                          {b.receiptUrl && (
                            <div className="text-[11px] text-secondary flex items-center gap-1.5 mt-1">
                              <span className="material-symbols-outlined text-[15px] text-primary">receipt_long</span>
                              {b.receiptUrl.startsWith("http") ? (
                                <a
                                  href={b.receiptUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-bold text-primary hover:text-primary-container underline flex items-center gap-1 bg-surface-container px-2 py-0.5 rounded-md shadow-2xs transition-colors"
                                  title="Ver capture del comprobante de pago"
                                >
                                  <span>Ver Capture del Pago</span>
                                  <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                                </a>
                              ) : (
                                <span className="truncate">Comprobante: {b.receiptUrl}</span>
                              )}
                            </div>
                          )}
                          {b.notes && (
                            <p className="text-xs text-on-surface-variant italic mt-1 bg-surface-container p-1.5 rounded-lg">
                              "{b.notes}"
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Action Controls Footer */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-outline-variant/20">
                        <div className="flex items-center gap-2 flex-wrap">
                          {/* THE PROMINENT UPWARD ARROW BUTTON */}
                          {!isConfirmed ? (
                            <button
                              onClick={() => handleConfirmReservation(b.id, b.clientName, b.date, b.timeSlot)}
                              className="px-4 py-2.5 rounded-xl bg-primary text-white hover:bg-primary-container active:scale-95 font-label-md text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
                              title="Marcar con la flecha arriba: confirma la reserva y bloquea este horario en la web"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-[20px] font-bold animate-bounce">
                                arrow_upward
                              </span>
                              <span>Confirmar &amp; Bloquear Hora</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => handleReleaseOrCancelReservation(b.id, b.clientName)}
                              className="px-3.5 py-2 rounded-xl bg-surface-container hover:bg-error-container/40 text-on-surface hover:text-error font-label-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border border-outline-variant/30"
                              title="Deshabilitar cita y liberar el horario para que otros pacientes puedan reservar"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-[17px]">lock_open</span>
                              <span>Deshabilitar / Liberar Horario</span>
                            </button>
                          )}

                          {/* Re-enable button if canceled */}
                          {b.status === "cancelada" && (
                            <button
                              onClick={() => handleConfirmReservation(b.id, b.clientName, b.date, b.timeSlot)}
                              className="px-3.5 py-2 rounded-xl bg-secondary text-white hover:bg-secondary/90 font-label-md text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-[17px]">arrow_upward</span>
                              <span>Volver a Confirmar &amp; Bloquear</span>
                            </button>
                          )}
                        </div>

                        {/* Secondary Actions: Edit and Delete */}
                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {/* EDIT / RESCHEDULE BUTTON */}
                          <button
                            onClick={() => handleOpenEditBooking(b)}
                            className="px-3 py-2 rounded-xl bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                            title="Editar fecha, horario o información de esta cita"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-[17px]">edit_calendar</span>
                            <span>Editar / Reagendar</span>
                          </button>

                          {/* DELETE BUTTON */}
                          <button
                            onClick={() => handleDeleteBooking(b.id, b.bookingCode)}
                            className="p-2 rounded-xl text-on-surface-variant hover:text-error hover:bg-error-container/40 transition-all cursor-pointer"
                            title="Eliminar cita"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ========================================================= */}
      {/* MODAL 1: VIEW PRODUCT DETAILS */}
      {/* ========================================================= */}
      {selectedProductForView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-surface-container-lowest max-w-2xl w-full rounded-3xl shadow-2xl border border-outline-variant/30 overflow-hidden my-8 animate-fade-in">
            {/* Header / Image banner */}
            <div className="relative h-60 w-full bg-surface-container">
              <img
                src={selectedProductForView.image}
                alt={selectedProductForView.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedProductForView(null)}
                className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 text-white hover:bg-black/80 flex items-center justify-center transition-all cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
              <div className="absolute bottom-3 left-4 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-primary text-white text-xs font-bold shadow-xs">
                  {selectedProductForView.badge}
                </span>
                <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold shadow-xs">
                  {selectedProductForView.category}
                </span>
              </div>
            </div>

            {/* Content Body */}
            <div className="p-6 flex flex-col gap-4 max-h-[60vh] overflow-y-auto">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs text-secondary font-bold uppercase tracking-wider">
                    {selectedProductForView.presentation}
                  </span>
                  <span className="text-2xl font-bold text-primary font-headline-sm">
                    €{selectedProductForView.price.toFixed(2)}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-primary mt-1 font-['Playfair_Display']">
                  {selectedProductForView.name}
                </h2>
                <p className="text-sm text-on-surface-variant mt-2 leading-relaxed">
                  {selectedProductForView.description}
                </p>
              </div>

              {/* Ingredients */}
              <div className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/20">
                <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-secondary">science</span>
                  <span>Fórmula &amp; Principios Activos</span>
                </h4>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {selectedProductForView.ingredients}
                </p>
              </div>

              {/* Benefits */}
              <div>
                <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-secondary">task_alt</span>
                  <span>Beneficios Terapéuticos Comprobados</span>
                </h4>
                <ul className="grid grid-cols-1 gap-1.5">
                  {selectedProductForView.benefits.map((b, idx) => (
                    <li
                      key={idx}
                      className="text-xs text-on-surface-variant flex items-start gap-2 bg-secondary-container/20 p-2 rounded-xl"
                    >
                      <span className="material-symbols-outlined text-[16px] text-secondary shrink-0 mt-0.5">
                        check
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* How to use */}
              <div className="p-3.5 rounded-2xl bg-primary/5 border border-primary/10">
                <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-primary">psychology_alt</span>
                  <span>Modo de Aplicación</span>
                </h4>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {selectedProductForView.howToUse}
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-surface-container-low border-t border-outline-variant/20 flex justify-end gap-2">
              <button
                onClick={() => setSelectedProductForView(null)}
                className="px-5 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 2: VIEW SERVICE DETAILS */}
      {/* ========================================================= */}
      {selectedServiceForView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-surface-container-lowest max-w-2xl w-full rounded-3xl shadow-2xl border border-outline-variant/30 overflow-hidden my-8 animate-fade-in">
            {/* Header / Image banner */}
            {selectedServiceForView.image ? (
              <div className="relative h-60 w-full bg-surface-container">
                <img
                  src={selectedServiceForView.image}
                  alt={selectedServiceForView.name}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => setSelectedServiceForView(null)}
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/60 text-white hover:bg-black/80 flex items-center justify-center transition-all cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
                <div className="absolute bottom-3 left-4 flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-primary text-white text-xs font-bold shadow-xs">
                    {selectedServiceForView.badge}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold shadow-xs">
                    {selectedServiceForView.duration} minutos
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-6 bg-secondary-container/30 border-b border-outline-variant/20 flex items-center justify-between">
                <div>
                  <span className="px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container text-xs font-bold">
                    {selectedServiceForView.badge}
                  </span>
                  <span className="ml-2 text-xs text-primary font-semibold">
                    ⏱️ {selectedServiceForView.duration} minutos de sesión
                  </span>
                </div>
                <button
                  onClick={() => setSelectedServiceForView(null)}
                  className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-variant flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            )}

            {/* Body */}
            <div className="p-6 flex flex-col gap-4 max-h-[60vh] overflow-y-auto">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl sm:text-2xl font-bold text-primary font-['Playfair_Display']">
                  {selectedServiceForView.name}
                </h2>
                <div className="text-right">
                  <span className="text-2xl font-bold text-primary font-headline-sm">
                    €{selectedServiceForView.price.toFixed(2)}
                  </span>
                  <span className="block text-xs font-bold text-secondary">
                    Abono 50%: €{selectedServiceForView.deposit.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Consists of */}
              <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/20">
                <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-secondary">spa</span>
                  <span>¿En qué consiste el tratamiento?</span>
                </h4>
                <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                  {selectedServiceForView.consistsOf}
                </p>
              </div>

              {/* Benefits */}
              <div className="p-4 rounded-2xl bg-secondary-container/20 border border-secondary-container/40">
                <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-secondary">favorite</span>
                  <span>Beneficios Terapéuticos</span>
                </h4>
                <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                  {selectedServiceForView.benefits}
                </p>
              </div>

              {/* Ideal for */}
              {selectedServiceForView.idealFor && (
                <div className="p-4 rounded-2xl bg-primary/5 border border-primary/10">
                  <h4 className="text-xs font-bold text-primary uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[16px] text-primary">groups</span>
                    <span>¿Para quién está recomendado?</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
                    {selectedServiceForView.idealFor}
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 bg-surface-container-low border-t border-outline-variant/20 flex justify-end gap-2">
              <button
                onClick={() => setSelectedServiceForView(null)}
                className="px-5 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary/90 transition-all cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 3: CREATE / EDIT PRODUCT (DEVICE FILE PICKER ONLY) */}
      {/* ========================================================= */}
      {productModalMode !== "none" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-surface-container-lowest max-w-3xl w-full rounded-3xl shadow-2xl border border-outline-variant/30 overflow-hidden my-8 animate-fade-in">
            {/* Header */}
            <div className="p-5 sm:p-6 bg-surface-container-low border-b border-outline-variant/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-secondary text-white flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">
                    {productModalMode === "create" ? "add_circle" : "edit_note"}
                  </span>
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-primary">
                    {productModalMode === "create" ? "Crear Nuevo Producto" : "Editar Producto"}
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    {productModalMode === "create"
                      ? "Completa los datos y selecciona la imagen desde tu dispositivo."
                      : "Modifica textos, precios o cambia la foto desde tus archivos."}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setProductModalMode("none")}
                className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-variant flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveProductForm} className="p-5 sm:p-6 flex flex-col gap-4 max-h-[75vh] overflow-y-auto">
              {/* IMAGE PICKER (DEVICE FILE INPUT ONLY - NO URLS) */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-secondary">photo_camera</span>
                  <span>Foto del Producto (Seleccionar de tu dispositivo)</span>
                </label>

                {/* Hidden File Input */}
                <input
                  ref={productFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleProductImageUpload}
                  className="hidden"
                />

                {pImageBase64 ? (
                  <div className="flex items-center gap-4 p-3 rounded-2xl bg-surface-container-low border border-outline-variant/30">
                    <img
                      src={pImageBase64}
                      alt="Vista previa"
                      className="w-24 h-24 rounded-xl object-cover border border-outline-variant/40 shrink-0 shadow-xs"
                    />
                    <div className="flex flex-col gap-2 flex-1 min-w-0">
                      <span className="text-xs font-semibold text-secondary flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Foto cargada desde tu dispositivo
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => productFileInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-lg bg-surface-container text-primary hover:bg-surface-variant text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-[15px]">file_upload</span>
                          <span>Cambiar Foto</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setPImageBase64("")}
                          className="px-2.5 py-1.5 rounded-lg text-error hover:bg-error-container/40 text-xs font-bold transition-all cursor-pointer"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => productFileInputRef.current?.click()}
                    className="p-6 border-2 border-dashed border-secondary/40 hover:border-secondary hover:bg-secondary/5 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all text-center"
                  >
                    <div className="w-12 h-12 rounded-full bg-secondary-container text-secondary flex items-center justify-center">
                      <span className="material-symbols-outlined text-[26px]">add_photo_alternate</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-primary">Toca aquí para seleccionar una foto</p>
                      <p className="text-xs text-on-surface-variant">Archivos JPG, PNG o WebP de tu computadora o móvil (hasta 5MB)</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Grid 2 cols: Name & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Nombre del Producto *
                  </label>
                  <input
                    type="text"
                    required
                    value={pName}
                    onChange={(e) => setPName(e.target.value)}
                    placeholder="Ej. Tratamiento Enzimas Recombinantes"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Categoría
                  </label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as HolisticProduct["category"])}
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    <option value="Cuidado Corporal">Cuidado Corporal</option>
                    <option value="Cuidado Facial">Cuidado Facial</option>
                    <option value="Aromaterapia">Aromaterapia</option>
                    <option value="Herramientas">Herramientas</option>
                    <option value="Nutrición">Nutrición</option>
                  </select>
                </div>
              </div>

              {/* Grid 3 cols: Price, Badge, Presentation */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Precio (€) *
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    placeholder="15"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Etiqueta / Badge
                  </label>
                  <input
                    type="text"
                    value={pBadge}
                    onChange={(e) => setPBadge(e.target.value)}
                    placeholder="Reductor, Vitalidad, Bestseller..."
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Presentación
                  </label>
                  <input
                    type="text"
                    value={pPresentation}
                    onChange={(e) => setPPresentation(e.target.value)}
                    placeholder="Frasco 100 ml, Sesión..."
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Short Description */}
              <div>
                <label className="text-xs font-bold text-on-surface-variant block mb-1">
                  Descripción Corta (Vista de Tarjeta)
                </label>
                <input
                  type="text"
                  value={pShortDesc}
                  onChange={(e) => setPShortDesc(e.target.value)}
                  placeholder="Resumen conciso para el catálogo..."
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Full Description */}
              <div>
                <label className="text-xs font-bold text-on-surface-variant block mb-1">
                  Descripción Detallada Completa
                </label>
                <textarea
                  rows={3}
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  placeholder="Explicación exhaustiva de las propiedades y acción del producto..."
                  className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Ingredients */}
              <div>
                <label className="text-xs font-bold text-on-surface-variant block mb-1">
                  Ingredientes &amp; Fórmula Activa
                </label>
                <input
                  type="text"
                  value={pIngredients}
                  onChange={(e) => setPIngredients(e.target.value)}
                  placeholder="Composición homeopática, principios botánicos, laboratorio..."
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Benefits (one per line) */}
              <div>
                <label className="text-xs font-bold text-on-surface-variant block mb-1">
                  Beneficios (Escribe un beneficio por línea)
                </label>
                <textarea
                  rows={3}
                  value={pBenefitsText}
                  onChange={(e) => setPBenefitsText(e.target.value)}
                  placeholder="Reducción de medidas&#10;Disminución de grasa localizada&#10;Firmeza y suavidad"
                  className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* How to use */}
              <div>
                <label className="text-xs font-bold text-on-surface-variant block mb-1">
                  Modo de Uso / Aplicación
                </label>
                <textarea
                  rows={2}
                  value={pHowToUse}
                  onChange={(e) => setPHowToUse(e.target.value)}
                  placeholder="Indicaciones de masaje, dosis o aplicación profesional..."
                  className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-outline-variant/20 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setProductModalMode("none")}
                  className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface hover:bg-surface-variant text-sm font-semibold transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-secondary text-white hover:bg-secondary/90 text-sm font-bold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">save</span>
                  <span>{productModalMode === "create" ? "Guardar Producto" : "Actualizar Producto"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 4: CREATE / EDIT SERVICE (DEVICE FILE PICKER ONLY) */}
      {/* ========================================================= */}
      {serviceModalMode !== "none" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-surface-container-lowest max-w-3xl w-full rounded-3xl shadow-2xl border border-outline-variant/30 overflow-hidden my-8 animate-fade-in">
            {/* Header */}
            <div className="p-5 sm:p-6 bg-surface-container-low border-b border-outline-variant/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-secondary text-white flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">
                    {serviceModalMode === "create" ? "add_circle" : "edit_note"}
                  </span>
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-primary">
                    {serviceModalMode === "create" ? "Agregar Nuevo Servicio / Terapia" : "Editar Servicio / Terapia"}
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    {serviceModalMode === "create"
                      ? "Configura la terapia y selecciona la fotografía ilustrativa de tu dispositivo."
                      : "Modifica precios, duración, descripción o reemplaza la foto desde tu dispositivo."}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setServiceModalMode("none")}
                className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-variant flex items-center justify-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveServiceForm} className="p-5 sm:p-6 flex flex-col gap-4 max-h-[75vh] overflow-y-auto">
              {/* IMAGE PICKER (DEVICE FILE INPUT ONLY - NO URLS) */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-secondary">photo_camera</span>
                  <span>Fotografía del Servicio (Seleccionar desde tu dispositivo)</span>
                </label>

                {/* Hidden File Input */}
                <input
                  ref={serviceFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleServiceImageUpload}
                  className="hidden"
                />

                {sImageBase64 ? (
                  <div className="flex items-center gap-4 p-3 rounded-2xl bg-surface-container-low border border-outline-variant/30">
                    <img
                      src={sImageBase64}
                      alt="Vista previa"
                      className="w-24 h-24 rounded-xl object-cover border border-outline-variant/40 shrink-0 shadow-xs"
                    />
                    <div className="flex flex-col gap-2 flex-1 min-w-0">
                      <span className="text-xs font-semibold text-secondary flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Foto seleccionada desde tu equipo
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => serviceFileInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-lg bg-surface-container text-primary hover:bg-surface-variant text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-[15px]">file_upload</span>
                          <span>Cambiar Foto</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSImageBase64("")}
                          className="px-2.5 py-1.5 rounded-lg text-error hover:bg-error-container/40 text-xs font-bold transition-all cursor-pointer"
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => serviceFileInputRef.current?.click()}
                    className="p-6 border-2 border-dashed border-secondary/40 hover:border-secondary hover:bg-secondary/5 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all text-center"
                  >
                    <div className="w-12 h-12 rounded-full bg-secondary-container text-secondary flex items-center justify-center">
                      <span className="material-symbols-outlined text-[26px]">add_photo_alternate</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-primary">Toca aquí para seleccionar fotografía del tratamiento</p>
                      <p className="text-xs text-on-surface-variant">Archivos JPG, PNG o WebP de tu dispositivo (opcional pero muy recomendado)</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Name & Target Area */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Nombre del Servicio / Terapia *
                  </label>
                  <input
                    type="text"
                    required
                    value={sName}
                    onChange={(e) => setSName(e.target.value)}
                    placeholder="Ej. Curación Especializada de Heridas"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Área del Servicio en la Página Principal *
                  </label>
                  <select
                    value={sCategoryId}
                    onChange={(e) => setSCategoryId(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    {services.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Price, Abono 50%, Duration, Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Precio Total (€) *
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={sPrice}
                    onChange={(e) => handleServicePriceChange(e.target.value)}
                    placeholder="30"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Abono 50% (€) *
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={sDeposit}
                    onChange={(e) => setSDeposit(e.target.value)}
                    placeholder="15"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Duración (Minutos) *
                  </label>
                  <input
                    type="number"
                    required
                    value={sDuration}
                    onChange={(e) => setSDuration(e.target.value)}
                    placeholder="60"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Etiqueta / Badge
                  </label>
                  <input
                    type="text"
                    value={sBadge}
                    onChange={(e) => setSBadge(e.target.value)}
                    placeholder="Clínico, Avanzado..."
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Consists Of */}
              <div>
                <label className="text-xs font-bold text-on-surface-variant block mb-1">
                  ¿En qué consiste el tratamiento? *
                </label>
                <textarea
                  rows={2}
                  required
                  value={sConsistsOf}
                  onChange={(e) => setSConsistsOf(e.target.value)}
                  placeholder="Detalla el protocolo, aparatología o técnicas empleadas..."
                  className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Benefits */}
              <div>
                <label className="text-xs font-bold text-on-surface-variant block mb-1">
                  Beneficios del Tratamiento *
                </label>
                <textarea
                  rows={2}
                  required
                  value={sBenefits}
                  onChange={(e) => setSBenefits(e.target.value)}
                  placeholder="Alivio del dolor, estimulación de la circulación, regeneración tisular..."
                  className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Ideal for */}
              <div>
                <label className="text-xs font-bold text-on-surface-variant block mb-1">
                  ¿Para quién es ideal?
                </label>
                <input
                  type="text"
                  value={sIdealFor}
                  onChange={(e) => setSIdealFor(e.target.value)}
                  placeholder="Personas con pie diabético, contracturas, lumbalgia, estrés crónico..."
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-outline-variant/20 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setServiceModalMode("none")}
                  className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface hover:bg-surface-variant text-sm font-semibold transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-secondary text-white hover:bg-secondary/90 text-sm font-bold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">save</span>
                  <span>{serviceModalMode === "create" ? "Guardar Servicio" : "Actualizar Servicio"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ========================================================= */}
      {/* MODAL 5: EDIT AREA & PHOTO (DEVICE FILE PICKER ONLY) */}
      {/* ========================================================= */}
      {isAreaModalOpen && editingArea && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-surface-container-lowest max-w-2xl w-full rounded-3xl shadow-2xl border border-outline-variant/30 overflow-hidden my-8 animate-fade-in">
            {/* Header */}
            <div className="p-5 sm:p-6 bg-surface-container-low border-b border-outline-variant/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-secondary text-white flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">category</span>
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-primary">
                    Editar Área: {editingArea.title}
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    Personaliza el título, descripción e imagen representativa de esta área.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAreaModalOpen(false)}
                className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-variant flex items-center justify-center cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveArea} className="p-5 sm:p-6 flex flex-col gap-4 max-h-[75vh] overflow-y-auto">
              {/* IMAGE PICKER (DEVICE FILE PICKER ONLY) */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-secondary">photo_camera</span>
                  <span>Fotografía del Área (Seleccionar desde tu dispositivo)</span>
                </label>

                {/* Hidden File Input */}
                <input
                  ref={areaFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAreaImageUpload}
                  className="hidden"
                />

                {areaImageBase64 ? (
                  <div className="flex items-center gap-4 p-3 rounded-2xl bg-surface-container-low border border-outline-variant/30">
                    <img
                      src={areaImageBase64}
                      alt="Vista previa del área"
                      className="w-24 h-24 rounded-xl object-cover border border-outline-variant/40 shrink-0 shadow-xs"
                    />
                    <div className="flex flex-col gap-2 flex-1 min-w-0">
                      <span className="text-xs font-semibold text-secondary flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Foto del área cargada desde tu equipo
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => areaFileInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-lg bg-surface-container text-primary hover:bg-surface-variant text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-[15px]">file_upload</span>
                          <span>Cambiar Foto</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setAreaImageBase64("")}
                          className="px-2.5 py-1.5 rounded-lg text-error hover:bg-error-container/40 text-xs font-bold transition-all cursor-pointer"
                        >
                          Quitar Foto
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => areaFileInputRef.current?.click()}
                    className="p-6 border-2 border-dashed border-secondary/40 hover:border-secondary hover:bg-secondary/5 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all text-center"
                  >
                    <div className="w-12 h-12 rounded-full bg-secondary-container text-secondary flex items-center justify-center">
                      <span className="material-symbols-outlined text-[26px]">add_photo_alternate</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-primary">Toca aquí para seleccionar fotografía del área</p>
                      <p className="text-xs text-on-surface-variant">Archivos JPG, PNG o WebP de tu dispositivo</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Title & Icon */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Título del Área *
                  </label>
                  <input
                    type="text"
                    required
                    value={areaTitle}
                    onChange={(e) => setAreaTitle(e.target.value)}
                    placeholder="Ej. Área Masajes & Corporal"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Icono (Material Symbols)
                  </label>
                  <div className="flex items-center gap-2">
                    <div className="w-11 h-11 rounded-xl bg-secondary-container text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px]">{areaIcon || "spa"}</span>
                    </div>
                    <input
                      type="text"
                      value={areaIcon}
                      onChange={(e) => setAreaIcon(e.target.value)}
                      placeholder="self_improvement, face, etc."
                      className="w-full h-11 px-3 rounded-xl bg-surface-container-low border border-outline-variant/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
              </div>

              {/* Subtitle */}
              <div>
                <label className="text-xs font-bold text-on-surface-variant block mb-1">
                  Subtítulo / Breve Descripción *
                </label>
                <textarea
                  rows={2}
                  required
                  value={areaSubtitle}
                  onChange={(e) => setAreaSubtitle(e.target.value)}
                  placeholder="Terapias manuales, relajación y moldeado somático..."
                  className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-outline-variant/20 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAreaModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface hover:bg-surface-variant text-sm font-semibold transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-secondary text-white hover:bg-secondary/90 text-sm font-bold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">save</span>
                  <span>Guardar Cambios del Área</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 6: EDIT ADMIN PROFILE & PHOTO (DEVICE FILE PICKER) */}
      {/* ========================================================= */}
      {isAdminProfileModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-surface-container-lowest max-w-2xl w-full rounded-3xl shadow-2xl border border-outline-variant/30 overflow-hidden my-8 animate-fade-in">
            {/* Header */}
            <div className="p-5 sm:p-6 bg-surface-container-low border-b border-outline-variant/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-secondary text-white flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">account_circle</span>
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-primary">
                    Perfil del Administrador &amp; Terapeuta
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    Actualiza tu nombre, especialidad, biografía y foto desde tu dispositivo.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAdminProfileModalOpen(false)}
                className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-variant flex items-center justify-center cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveAdminProfile} className="p-5 sm:p-6 flex flex-col gap-4 max-h-[75vh] overflow-y-auto">
              {/* IMAGE PICKER (DEVICE FILE INPUT ONLY) */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-primary uppercase tracking-wider flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px] text-secondary">photo_camera</span>
                  <span>Fotografía de Perfil (Seleccionar desde tu dispositivo)</span>
                </label>

                {/* Hidden File Input */}
                <input
                  ref={adminFileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAdminImageUpload}
                  className="hidden"
                />

                {admImageBase64 ? (
                  <div className="flex items-center gap-4 p-3 rounded-2xl bg-surface-container-low border border-outline-variant/30">
                    <img
                      src={admImageBase64}
                      alt="Foto de perfil"
                      className="w-20 h-20 rounded-full object-cover border-2 border-secondary/40 shrink-0 shadow-xs"
                    />
                    <div className="flex flex-col gap-2 flex-1 min-w-0">
                      <span className="text-xs font-semibold text-secondary flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">check_circle</span>
                        Foto seleccionada desde tu equipo
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => adminFileInputRef.current?.click()}
                          className="px-3 py-1.5 rounded-lg bg-surface-container text-primary hover:bg-surface-variant text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-[15px]">file_upload</span>
                          <span>Cambiar Foto</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => adminFileInputRef.current?.click()}
                    className="p-6 border-2 border-dashed border-secondary/40 hover:border-secondary hover:bg-secondary/5 rounded-2xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all text-center"
                  >
                    <div className="w-12 h-12 rounded-full bg-secondary-container text-secondary flex items-center justify-center">
                      <span className="material-symbols-outlined text-[26px]">add_a_photo</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-primary">Toca aquí para seleccionar tu foto de perfil</p>
                      <p className="text-xs text-on-surface-variant">Archivos JPG, PNG o WebP de tu dispositivo</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Nombre del Administrador / Terapeuta *
                  </label>
                  <input
                    type="text"
                    required
                    value={admName}
                    onChange={(e) => setAdmName(e.target.value)}
                    placeholder="Lic. Miriam Martínez"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Teléfono / WhatsApp de Contacto
                  </label>
                  <input
                    type="text"
                    value={admPhone}
                    onChange={(e) => setAdmPhone(e.target.value)}
                    placeholder="+58 412-5199036"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Title & Subtitle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Título Profesional / Especialidad
                  </label>
                  <input
                    type="text"
                    value={admTitle}
                    onChange={(e) => setAdmTitle(e.target.value)}
                    placeholder="Dirección Terapéutica & Enfermera Especialista"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Frase o Subtítulo Destacado
                  </label>
                  <input
                    type="text"
                    value={admSubtitle}
                    onChange={(e) => setAdmSubtitle(e.target.value)}
                    placeholder="Pasión por el Bienestar Integral"
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Bio */}
              <div>
                <label className="text-xs font-bold text-on-surface-variant block mb-1">
                  Biografía / Mensaje Institucional
                </label>
                <textarea
                  rows={3}
                  value={admBio}
                  onChange={(e) => setAdmBio(e.target.value)}
                  placeholder="Describe la misión, visión o trayectoria profesional..."
                  className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-outline-variant/20 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAdminProfileModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface hover:bg-surface-variant text-sm font-semibold transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-secondary text-white hover:bg-secondary/90 text-sm font-bold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">save</span>
                  <span>Guardar Perfil</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 7: BULK PRODUCT CREATION (CART-STYLE MULTI-ADD) */}
      {/* ========================================================= */}
      {isBulkProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="bg-surface-container-lowest max-w-4xl w-full rounded-3xl shadow-2xl border border-outline-variant/30 overflow-hidden my-6 animate-fade-in flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="p-5 sm:p-6 bg-surface-container-low border-b border-outline-variant/30 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-secondary text-white flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">add_shopping_cart</span>
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-primary flex items-center gap-2">
                    <span>Carga Múltiple de Productos</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-semibold">
                      Tipo Carrito Lote
                    </span>
                  </h2>
                  <p className="text-xs text-on-surface-variant">
                    Agrega varios productos a la vez completando cada fila. Guarda todos en un solo clic.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsBulkProductModalOpen(false)}
                className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-variant flex items-center justify-center cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveBulkProducts} className="flex-1 flex flex-col overflow-hidden p-5 sm:p-6">
              {/* Product Rows Table / List */}
              <div className="flex-1 overflow-y-auto flex flex-col gap-3 pr-1">
                {bulkRows.map((row, idx) => (
                  <div
                    key={row.id}
                    className="p-3.5 rounded-2xl bg-surface-container-low border border-outline-variant/30 flex flex-col md:flex-row md:items-center gap-3 transition-all hover:border-primary/40"
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                    </div>

                    {/* Name */}
                    <div className="flex-1 min-w-[180px]">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase block mb-1 md:hidden">
                        Nombre del Producto *
                      </label>
                      <input
                        type="text"
                        required
                        value={row.name}
                        onChange={(e) => handleBulkRowChange(row.id, "name", e.target.value)}
                        placeholder={`Ej. Aceite Esencial de Romero #${idx + 1}`}
                        className="w-full h-10 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary font-medium"
                      />
                    </div>

                    {/* Category */}
                    <div className="w-full md:w-44">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase block mb-1 md:hidden">
                        Categoría
                      </label>
                      <select
                        value={row.category}
                        onChange={(e) => handleBulkRowChange(row.id, "category", e.target.value as any)}
                        className="w-full h-10 px-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer font-medium"
                      >
                        <option value="Cuidado Corporal">Cuidado Corporal</option>
                        <option value="Cuidado Facial">Cuidado Facial</option>
                        <option value="Aromaterapia">Aromaterapia</option>
                        <option value="Herramientas">Herramientas</option>
                        <option value="Nutrición">Nutrición</option>
                      </select>
                    </div>

                    {/* Price */}
                    <div className="w-full md:w-24">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase block mb-1 md:hidden">
                        Precio (€)
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        required
                        value={row.price}
                        onChange={(e) => handleBulkRowChange(row.id, "price", e.target.value)}
                        placeholder="15"
                        className="w-full h-10 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary font-bold"
                      />
                    </div>

                    {/* Presentation */}
                    <div className="w-full md:w-36">
                      <label className="text-[10px] font-bold text-on-surface-variant uppercase block mb-1 md:hidden">
                        Presentación
                      </label>
                      <input
                        type="text"
                        value={row.presentation}
                        onChange={(e) => handleBulkRowChange(row.id, "presentation", e.target.value)}
                        placeholder="Frasco 100 ml"
                        className="w-full h-10 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/30 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    {/* In Stock toggle */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <label className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-primary">
                        <input
                          type="checkbox"
                          checked={row.inStock}
                          onChange={(e) => handleBulkRowChange(row.id, "inStock", e.target.checked)}
                          className="rounded text-primary focus:ring-primary cursor-pointer w-4 h-4"
                        />
                        <span className="hidden lg:inline text-[11px]">En Stock</span>
                      </label>
                    </div>

                    {/* Remove row */}
                    <button
                      type="button"
                      onClick={() => handleRemoveBulkRow(row.id)}
                      className="p-2 rounded-xl text-on-surface-variant hover:text-error hover:bg-error-container/40 transition-colors cursor-pointer shrink-0"
                      title="Eliminar fila"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                ))}
              </div>

              {/* Add row action bar */}
              <div className="pt-3 flex items-center justify-between border-t border-outline-variant/20 mt-3">
                <button
                  type="button"
                  onClick={handleAddBulkRow}
                  className="px-4 py-2 rounded-xl bg-secondary-container text-on-secondary-container hover:bg-secondary-container/80 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">add</span>
                  <span>+ Añadir otra fila de producto</span>
                </button>

                <div className="text-xs text-on-surface-variant font-medium">
                  {bulkRows.filter((r) => r.name.trim()).length} de {bulkRows.length} productos listos
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-outline-variant/20 flex items-center justify-end gap-3 mt-3">
                <button
                  type="button"
                  onClick={() => setIsBulkProductModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface hover:bg-surface-variant text-sm font-semibold transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-secondary text-white hover:bg-secondary/90 text-sm font-bold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">save</span>
                  <span>Guardar Todos los Productos ({bulkRows.filter((r) => r.name.trim()).length})</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL 8: EDIT / RESCHEDULE APPOINTMENT */}
      {/* ========================================================= */}
      {editingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-surface-container-lowest max-w-xl w-full rounded-3xl shadow-2xl border border-outline-variant/30 overflow-hidden my-8 animate-fade-in">
            {/* Header */}
            <div className="p-5 sm:p-6 bg-surface-container-low border-b border-outline-variant/30 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-secondary text-white flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">edit_calendar</span>
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-primary">
                    Editar / Reagendar Cita
                  </h2>
                  <p className="text-xs text-on-surface-variant flex items-center gap-1 mt-0.5">
                    <span>Código:</span>
                    <strong className="font-mono text-primary bg-primary/10 px-2 py-0.5 rounded-md">
                      {editingBooking.bookingCode || `#MSH-${(editingBooking.id || "").replace(/\D/g, "").slice(-3) || "885"}`}
                    </strong>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingBooking(null)}
                className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-variant flex items-center justify-center cursor-pointer"
                type="button"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveEditBooking} className="p-5 sm:p-6 flex flex-col gap-4 max-h-[75vh] overflow-y-auto">
              {/* Date and Time Slot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Fecha de la Cita *
                  </label>
                  <input
                    type="date"
                    required
                    value={bDate}
                    onChange={(e) => setBDate(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Horario Disponible *
                  </label>
                  <select
                    value={bTimeSlot}
                    onChange={(e) => setBTimeSlot(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                    <option value="05:30 PM">05:30 PM</option>
                  </select>
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="text-xs font-bold text-on-surface-variant block mb-1">
                  Estado de la Reserva *
                </label>
                <select
                  value={bStatus}
                  onChange={(e) => setBStatus(e.target.value as any)}
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer font-bold"
                >
                  <option value="confirmada">Confirmada (Bloquea esta hora en la web)</option>
                  <option value="pendiente">Pendiente de Confirmar</option>
                  <option value="cancelada">Deshabilitada / Cancelada (Libera la hora)</option>
                </select>
              </div>

              {/* Client Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Nombre del Paciente *
                  </label>
                  <input
                    type="text"
                    required
                    value={bClientName}
                    onChange={(e) => setBClientName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-on-surface-variant block mb-1">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="text"
                    required
                    value={bClientPhone}
                    onChange={(e) => setBClientPhone(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Treatment Name */}
              <div>
                <label className="text-xs font-bold text-on-surface-variant block mb-1">
                  Tratamiento o Terapia
                </label>
                <input
                  type="text"
                  value={bTreatmentName}
                  onChange={(e) => setBTreatmentName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs font-bold text-on-surface-variant block mb-1">
                  Notas / Observaciones Clínicas
                </label>
                <textarea
                  rows={2}
                  value={bNotes}
                  onChange={(e) => setBNotes(e.target.value)}
                  placeholder="Detalles sobre el estado del paciente, acuerdos especiales o reagendamiento..."
                  className="w-full p-3.5 rounded-xl bg-surface-container-low border border-outline-variant/30 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-outline-variant/20 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="px-4 py-2.5 rounded-xl bg-surface-container text-on-surface hover:bg-surface-variant text-sm font-semibold transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-secondary text-white hover:bg-secondary/90 text-sm font-bold shadow-xs transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-[18px]">save</span>
                  <span>Guardar Cambios de la Cita</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
