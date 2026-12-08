import React, { useState, useEffect } from "react";
import { ALL_TREATMENTS, Treatment } from "../data/services";
import { UserSession } from "./LoginModal";
import { Booking, addStoredBooking, getBlockedSlots } from "../data/bookings";
import { getApiUrl } from "../data/api";
import { PushNotificationButton } from "./PushNotificationButton";

interface BookingWizardProps {
  selectedTreatment: Treatment;
  onTreatmentChange: (treatment: Treatment) => void;
  currentUser?: UserSession | null;
  treatments?: Treatment[];
}

const TIME_SLOTS = [
  "09:00 AM",
  "11:00 AM",
  "02:00 PM",
  "04:00 PM",
  "05:30 PM",
];

function getLocalDateStr(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseSlotTo24h(slotStr: string): { hours: number; minutes: number } | null {
  const match = slotStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return { hours, minutes };
}

function isSlotInPast(dateStr: string, slotStr: string, now: Date = new Date()): boolean {
  if (!dateStr) return true;
  const parts = dateStr.split("-").map((n) => parseInt(n, 10));
  if (parts.length !== 3 || parts.some(isNaN)) return false;
  const parsedTime = parseSlotTo24h(slotStr);
  if (!parsedTime) return false;
  const slotDate = new Date(parts[0], parts[1] - 1, parts[2], parsedTime.hours, parsedTime.minutes, 0, 0);
  return slotDate.getTime() <= now.getTime();
}

export const BookingWizard: React.FC<BookingWizardProps> = ({
  selectedTreatment,
  onTreatmentChange,
  currentUser,
  treatments,
}) => {
  const availableTreatments = treatments && treatments.length > 0 ? treatments : ALL_TREATMENTS;
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [now, setNow] = useState<Date>(() => new Date());
  const todayStr = getLocalDateStr(now);
  const [selectedDate, setSelectedDate] = useState<string>(() => getLocalDateStr(new Date()));
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("09:00 AM");

  const timeSlots = TIME_SLOTS;

  // Actualizar reloj cada 30 segundos para bloquear horarios que acaban de pasar
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  // Horarios bloqueados / reservados (sincronizado con PostgreSQL + local)
  const [blockedSlots, setBlockedSlots] = useState<string[]>(() => getBlockedSlots(todayStr));
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);

  const isSlotUnavailable = (slot: string): boolean => {
    return blockedSlots.includes(slot) || isSlotInPast(selectedDate, slot, now);
  };

  const fetchBlockedSlotsForDate = async (dateStr: string) => {
    const localBlocked = getBlockedSlots(dateStr);
    setBlockedSlots(localBlocked);

    if (!dateStr) return;
    setLoadingSlots(true);
    try {
      const res = await fetch(`${getApiUrl()}/api/citas/ocupadas?fecha=${encodeURIComponent(dateStr)}`);
      if (res.ok) {
        const json = await res.json();
        if (json?.ocupados && Array.isArray(json.ocupados)) {
          // PostgreSQL es la fuente de verdad en tiempo real (refleja reservas, cancelaciones y eliminaciones)
          setBlockedSlots(json.ocupados);
        }
      }
    } catch (err) {
      console.warn("No se pudo consultar disponibilidad en backend, usando datos locales:", err);
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    fetchBlockedSlotsForDate(selectedDate);
  }, [selectedDate, currentStep]);

  useEffect(() => {
    const handleUpdate = () => {
      fetchBlockedSlotsForDate(selectedDate);
    };
    window.addEventListener("msh_bookings_updated", handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener("msh_bookings_updated", handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [selectedDate]);

  // Si el horario seleccionado quedó reservado o ya pasó, seleccionar automáticamente el primer horario libre
  useEffect(() => {
    if (!selectedTimeSlot || isSlotUnavailable(selectedTimeSlot)) {
      const firstFree = timeSlots.find((s) => !isSlotUnavailable(s));
      setSelectedTimeSlot(firstFree || "");
    }
  }, [blockedSlots, selectedDate, now, selectedTimeSlot]);

  // Form State
  const [clientName, setClientName] = useState<string>(currentUser?.name || "");
  const [clientPhone, setClientPhone] = useState<string>(currentUser?.phone || "");
  const [clientRef, setClientRef] = useState<string>("");
  const [receiptFile, setReceiptFile] = useState<File | null>(null);

  // Sync with currentUser when user logs in/out
  useEffect(() => {
    if (currentUser?.name && !clientName) {
      setClientName(currentUser.name);
    }
    if (currentUser?.phone && !clientPhone) {
      setClientPhone(currentUser.phone);
    }
  }, [currentUser]);

  // Copy feedback state
  const [copiedRif, setCopiedRif] = useState<boolean>(false);
  const [copiedPhone, setCopiedPhone] = useState<boolean>(false);
  const [copiedBank0108, setCopiedBank0108] = useState<boolean>(false);
  const [copiedBank0102, setCopiedBank0102] = useState<boolean>(false);

  // Comprobante upload & direct URL state
  const [uploadedReceiptUrl, setUploadedReceiptUrl] = useState<string>("");
  const [isUploadingReceipt, setIsUploadingReceipt] = useState<boolean>(false);

  // Booking reference code generated on submit
  const [bookingCode, setBookingCode] = useState<string>("#MSH-885");

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const found = availableTreatments.find((t) => t.id === e.target.value);
    if (found) {
      onTreatmentChange(found);
    }
  };

  const copyToClipboard = (
    text: string,
    type: "rif" | "phone" | "bank0108" | "bank0102"
  ) => {
    navigator.clipboard.writeText(text).then(() => {
      if (type === "rif") {
        setCopiedRif(true);
        setTimeout(() => setCopiedRif(false), 2000);
      } else if (type === "phone") {
        setCopiedPhone(true);
        setTimeout(() => setCopiedPhone(false), 2000);
      } else if (type === "bank0108") {
        setCopiedBank0108(true);
        setTimeout(() => setCopiedBank0108(false), 2000);
      } else if (type === "bank0102") {
        setCopiedBank0102(true);
        setTimeout(() => setCopiedBank0102(false), 2000);
      }
    });
  };

  // Comprimir imagen en cliente para guardar liviano y definitivo en PostgreSQL
  const fileToOptimizedBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onload = () => {
        const result = reader.result as string;
        if (!file.type.startsWith("image/") || file.size < 350 * 1024) {
          resolve(result);
          return;
        }
        const img = new Image();
        img.onerror = () => resolve(result);
        img.onload = () => {
          const maxDim = 1400;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(result);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.src = result;
      };
      reader.readAsDataURL(file);
    });
  };

  // Subir captura directamente a PostgreSQL para generar enlace definitivo (nunca vence)
  const uploadReceiptFile = async (file: File): Promise<string> => {
    setIsUploadingReceipt(true);

    try {
      const API_URL = getApiUrl();
      const base64 = await fileToOptimizedBase64(file);

      const res = await fetch(`${API_URL}/api/upload-comprobante`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: base64,
          filename: file.name,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const finalUrl = data.publicUrl || data.url;
        if (finalUrl) {
          setUploadedReceiptUrl(finalUrl);
          setIsUploadingReceipt(false);
          return finalUrl;
        }
      }
    } catch (err) {
      console.warn("Error al guardar comprobante en la base de datos:", err);
    }

    setIsUploadingReceipt(false);
    return file.name;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      setReceiptFile(files[0]);
      uploadReceiptFile(files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setReceiptFile(e.dataTransfer.files[0]);
      uploadReceiptFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validación final: no permitir agendar fechas ni horarios que ya pasaron o están reservados
    if (!selectedDate || !selectedTimeSlot || isSlotInPast(selectedDate, selectedTimeSlot, new Date())) {
      alert("La fecha u horario seleccionado ya pasó. Por favor elige un horario disponible.");
      setCurrentStep(2);
      return;
    }

    let finalReceiptUrl = uploadedReceiptUrl;
    if (!finalReceiptUrl && receiptFile) {
      finalReceiptUrl = await uploadReceiptFile(receiptFile);
    }

    const randNum = Math.floor(100 + Math.random() * 900);
    const code = `#MSH-${randNum}`;
    setBookingCode(code);

    const depositNum = selectedTreatment ? selectedTreatment.price * 0.5 : 15;
    const finalClientName = clientName.trim() || currentUser?.name || "Cliente";
    const finalClientPhone = clientPhone.trim() || currentUser?.phone || "No especificado";
    const finalClientEmail = currentUser?.email || "";

    // 1. Convertimos el ID del tratamiento a número entero si existe
    const servicioId = typeof selectedTreatment?.id === 'number' 
      ? selectedTreatment.id 
      : parseInt(selectedTreatment?.id || '0', 10) || null;

    // 2. Preparamos los datos para backend
    const datosCita = {
      usuario_id: currentUser?.id || null,
      servicio_id: servicioId,
      servicio_nombre: selectedTreatment?.name,
      cliente_nombre: finalClientName,
      cliente_telefono: finalClientPhone,
      cliente_email: finalClientEmail,
      fecha_cita: selectedDate,
      hora_cita: selectedTimeSlot,
      metodo_pago: 'pago_movil',
      referencia_pago: clientRef.trim() || 'N/A',
      comprobante_url: finalReceiptUrl || (receiptFile ? receiptFile.name : ''),
      codigo_reserva: code,
      notas: `Reserva web para ${finalClientName}. Tel: ${finalClientPhone}. Ref: ${clientRef.trim() || 'N/A'}`
    };

    let backendCitaId: string | null = null;
    try {
      const API_URL = getApiUrl();

      const res = await fetch(`${API_URL}/api/citas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(datosCita),
      });

      if (res.ok) {
        const json = await res.json();
        if (json?.data?.id) {
          backendCitaId = `db-${json.data.id}`;
        }
      } else if (res.status === 400 || res.status === 409) {
        const errJson = await res.json().catch(() => ({}));
        alert(errJson.error || "Este horario ya no está disponible. Por favor selecciona otro.");
        fetchBlockedSlotsForDate(selectedDate);
        setCurrentStep(2);
        return;
      }
    } catch (error) {
      console.warn('Backend no disponible, cita guardada localmente con éxito:', error);
    }

    // Registrar la reserva en el almacén local accesible para la Lic. Miriam
    const newBooking: Booking = {
      id: backendCitaId || "book-" + Date.now().toString(),
      bookingCode: code,
      clientName: finalClientName,
      clientPhone: finalClientPhone,
      clientEmail: finalClientEmail,
      treatmentId: selectedTreatment?.id || "servicio-general",
      treatmentName: selectedTreatment?.name || "Servicio Spa Holístico",
      category: selectedTreatment?.category,
      date: selectedDate,
      timeSlot: selectedTimeSlot,
      price: selectedTreatment?.price || 30,
      deposit: depositNum,
      paymentMethod: "Pago Móvil",
      paymentRef: clientRef.trim() || "N/A",
      receiptUrl: finalReceiptUrl || (receiptFile ? receiptFile.name : undefined),
      status: "pendiente",
      notes: datosCita.notas,
      createdAt: new Date().toISOString(),
    };

    addStoredBooking(newBooking);

    setCurrentStep(6);
  };

  const resetWizard = () => {
    setCurrentStep(1);
    setReceiptFile(null);
    setUploadedReceiptUrl("");
    setClientName("");
    setClientPhone("");
    setClientRef("");
  };

  const depositAmount = (selectedTreatment.price * 0.5).toFixed(2);
  const remainingAmount = (selectedTreatment.price * 0.5).toFixed(2);

  const receiptLinkText = uploadedReceiptUrl && uploadedReceiptUrl.startsWith("http")
    ? `\n📎 Link del Capture: ${uploadedReceiptUrl}`
    : receiptFile
    ? `\n📎 Comprobante adjunto: ${receiptFile.name}`
    : "";

  const whatsappMessage = encodeURIComponent(
    `¡Hola Miriam! He completado mi reserva ${bookingCode} en Mi Spa Holístico:\n\n` +
      `🌿 Tratamiento: ${selectedTreatment.name}\n` +
      `📅 Fecha: ${selectedDate} a las ${selectedTimeSlot}\n` +
      `👤 Cliente: ${clientName || "Cliente"}\n` +
      `📞 Teléfono: ${clientPhone || "No especificado"}\n` +
      `💳 Ref. Pago: ${clientRef || "Pendiente"}${receiptLinkText}\n\n` +
      `Por favor confirma mi espacio. ¡Muchas gracias!`
  );

  return (
    <section
      className="w-full px-4 sm:px-6 lg:px-8 py-space-xl bg-surface-bright"
      id="modulo-reserva"
    >
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-space-lg">
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-semibold">
            Reserva Instantánea
          </span>
          <h2 className="text-3xl sm:text-4xl font-['Playfair_Display'] text-primary tracking-tight mt-1">
            Tu Cita en 5 Pasos
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-md mx-auto">
            Elige tu tratamiento, aparta con el 50% de abono y asegura tu espacio.
          </p>
        </div>

        {/* Main Wizard Container */}
        <div className="bg-surface-container-lowest rounded-3xl p-5 sm:p-8 shadow-md flex flex-col border border-outline-variant/30">
          {/* Progress Stepper Indicator */}
          {currentStep <= 5 && (
            <div className="flex items-center justify-between mb-space-md px-space-xs">
              {[1, 2, 3, 4, 5].map((stepNumber, idx) => {
                const isActiveOrDone = stepNumber <= currentStep;
                return (
                  <React.Fragment key={stepNumber}>
                    <div
                      className={`step-indicator w-8 h-8 rounded-full flex items-center justify-center font-label-md text-label-md font-bold transition-all ${
                        isActiveOrDone
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container-highest text-on-surface-variant"
                      }`}
                      id={`step-dot-${stepNumber}`}
                    >
                      {stepNumber}
                    </div>
                    {idx < 4 && (
                      <div
                        className={`flex-1 h-1 mx-1 rounded-full transition-all ${
                          stepNumber < currentStep
                            ? "bg-primary"
                            : "bg-surface-container-highest"
                        }`}
                        id={`step-line-${stepNumber}`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          )}

          {/* PASO 1: SELECCIÓN DE TRATAMIENTO */}
          {currentStep === 1 && (
            <div className="wizard-pane flex flex-col" id="wizard-step-1">
              <div className="flex items-center gap-space-xs mb-space-xs text-primary">
                <span className="material-symbols-outlined text-[20px]">spa</span>
                <span className="font-headline-sm text-headline-sm">
                  Paso 1: Elige tu Tratamiento
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
                Selecciona el ritual o terapia que deseas recibir:
              </p>

              <div className="relative mb-space-md">
                <select
                  className="w-full h-12 px-space-md rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary shadow-sm appearance-none pr-10 cursor-pointer"
                  id="select-treatment"
                  value={selectedTreatment.id}
                  onChange={handleSelectChange}
                >
                  {availableTreatments.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} - ${t.price}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-outlined text-[20px] text-on-surface-variant absolute right-3 top-3.5 pointer-events-none">
                  expand_more
                </span>
              </div>

              <div className="p-space-md rounded-2xl bg-surface-container flex items-center justify-between mb-space-md">
                <div className="flex flex-col pr-2">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Inversión del Tratamiento:
                  </span>
                  <span
                    className="font-label-md text-label-md text-primary font-bold"
                    id="selected-service-name-label"
                  >
                    {selectedTreatment.name}
                  </span>
                </div>
                <span
                  className="font-headline-sm text-headline-sm text-primary font-bold shrink-0"
                  id="selected-service-price-label"
                >
                  ${selectedTreatment.price}
                </span>
              </div>

              <button
                className="w-full h-12 rounded-full bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-space-xs shadow-sm hover:bg-primary-container active:scale-[0.99] transition-all cursor-pointer"
                onClick={() => setCurrentStep(2)}
                type="button"
              >
                <span>Continuar a Fecha y Horario</span>
                <span className="material-symbols-outlined text-[20px]">
                  arrow_forward
                </span>
              </button>
            </div>
          )}

          {/* PASO 2: FECHA Y HORARIO */}
          {currentStep === 2 && (
            <div className="wizard-pane flex flex-col" id="wizard-step-2">
              <div className="flex items-center gap-space-xs mb-space-xs text-primary">
                <span className="material-symbols-outlined text-[20px]">
                  event_available
                </span>
                <span className="font-headline-sm text-headline-sm">
                  Paso 2: Fecha y Horario
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
                Elige cuándo deseas disfrutar tu sesión:
              </p>

              <label
                className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-1"
                htmlFor="booking-date"
              >
                Selecciona el Día
              </label>
              <input
                className="w-full h-12 px-space-md rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md mb-space-md focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                id="booking-date"
                type="date"
                min={todayStr}
                value={selectedDate}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val && val < todayStr) {
                    setSelectedDate(todayStr);
                  } else {
                    setSelectedDate(val);
                  }
                }}
              />

              <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-space-xs">
                Horarios Disponibles:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 mb-space-md" id="slots-container">
                {timeSlots.map((slot) => {
                  const isBooked = blockedSlots.includes(slot);
                  const isPast = !isBooked && isSlotInPast(selectedDate, slot, now);
                  const isUnavailable = isBooked || isPast;
                  const isSelected = selectedTimeSlot === slot && !isUnavailable;
                  return (
                    <button
                      key={slot}
                      disabled={isUnavailable}
                      className={`time-slot-btn min-h-12 py-1.5 px-2 rounded-xl font-label-md text-xs sm:text-sm font-semibold transition-all relative flex flex-col items-center justify-center ${
                        isUnavailable
                          ? "bg-surface-container/60 text-on-surface-variant/40 border border-outline-variant/30 cursor-not-allowed opacity-60"
                          : isSelected
                          ? "bg-primary text-on-primary shadow-xs cursor-pointer"
                          : "bg-surface-container-low text-on-surface hover:bg-surface-variant cursor-pointer"
                      }`}
                      onClick={() => !isUnavailable && setSelectedTimeSlot(slot)}
                      type="button"
                      title={
                        isBooked
                          ? "Horario ya reservado en la agenda"
                          : isPast
                          ? "Este horario ya pasó"
                          : slot
                      }
                    >
                      <span className={isUnavailable ? "line-through opacity-75" : ""}>{slot}</span>
                      {isBooked && (
                        <span className="text-[10px] font-bold text-error flex items-center gap-0.5 mt-0.5">
                          <span className="material-symbols-outlined text-[12px]">lock</span>
                          <span>Reservado</span>
                        </span>
                      )}
                      {isPast && (
                        <span className="text-[10px] font-semibold text-on-surface-variant flex items-center gap-0.5 mt-0.5">
                          <span className="material-symbols-outlined text-[12px]">history</span>
                          <span>Pasado</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {loadingSlots && (
                <p className="text-xs text-on-surface-variant mb-2 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[15px] animate-spin">sync</span>
                  <span>Verificando disponibilidad en tiempo real...</span>
                </p>
              )}

              {(() => {
                const unavailableCount = timeSlots.filter((s) => isSlotUnavailable(s)).length;
                const hasPast = timeSlots.some((s) => isSlotInPast(selectedDate, s, now));
                const allUnavailable = unavailableCount >= timeSlots.length;
                if (unavailableCount === 0) return null;

                const handleSelectTomorrow = () => {
                  const tomorrow = new Date(now);
                  tomorrow.setDate(tomorrow.getDate() + 1);
                  setSelectedDate(getLocalDateStr(tomorrow));
                };

                return (
                  <div className="p-2.5 rounded-xl bg-secondary-container/50 text-on-secondary-container flex flex-wrap items-center justify-between gap-2 mb-space-md text-xs border border-secondary-container/80">
                    <div className="flex items-center gap-2">
                      <span className="material-symbols-outlined text-[18px] text-secondary shrink-0">event_busy</span>
                      <span>
                        {allUnavailable
                          ? "No quedan horarios disponibles para esta fecha. Por favor selecciona otro día."
                          : hasPast && blockedSlots.length > 0
                          ? "Los horarios pasados o con candado ya no están disponibles."
                          : hasPast
                          ? "Los horarios que ya pasaron aparecen deshabilitados."
                          : "Los horarios con candado ya están reservados en la agenda y no están disponibles."}
                      </span>
                    </div>
                    {allUnavailable && selectedDate === todayStr && (
                      <button
                        type="button"
                        onClick={handleSelectTomorrow}
                        className="px-3 py-1 rounded-lg bg-primary text-on-primary font-semibold text-xs hover:bg-primary-container transition-colors cursor-pointer shrink-0"
                      >
                        Ver mañana
                      </button>
                    )}
                  </div>
                );
              })()}

              <div className="flex gap-space-xs">
                <button
                  className="w-1/3 h-12 rounded-full bg-surface-container text-on-surface font-label-md text-label-md hover:bg-surface-variant transition-colors cursor-pointer"
                  onClick={() => setCurrentStep(1)}
                  type="button"
                >
                  Atrás
                </button>
                <button
                  disabled={!selectedTimeSlot || isSlotUnavailable(selectedTimeSlot)}
                  className={`flex-1 h-12 rounded-full font-label-lg text-label-lg flex items-center justify-center gap-space-xs shadow-sm transition-all ${
                    !selectedTimeSlot || isSlotUnavailable(selectedTimeSlot)
                      ? "bg-surface-container-highest text-on-surface-variant/60 cursor-not-allowed"
                      : "bg-primary text-on-primary hover:bg-primary-container active:scale-[0.99] cursor-pointer"
                  }`}
                  onClick={() => {
                    if (selectedTimeSlot && !isSlotUnavailable(selectedTimeSlot)) {
                      setCurrentStep(3);
                    }
                  }}
                  type="button"
                >
                  <span>Ver Desglose de Pago</span>
                  <span className="material-symbols-outlined text-[20px]">
                    arrow_forward
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* PASO 3: DESGLOSE DE PAGO EN TIEMPO REAL */}
          {currentStep === 3 && (
            <div className="wizard-pane flex flex-col" id="wizard-step-3">
              <div className="flex items-center gap-space-xs mb-space-xs text-primary">
                <span className="material-symbols-outlined text-[20px]">
                  receipt_long
                </span>
                <span className="font-headline-sm text-headline-sm">
                  Paso 3: Desglose de Pago
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
                Cálculo transparente en tiempo real para confirmar tu cita:
              </p>

              <div className="flex flex-col gap-space-sm mb-space-md">
                <div className="p-space-md rounded-2xl bg-surface-container flex justify-between items-center">
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Precio Total del Servicio
                  </span>
                  <span
                    className="font-headline-sm text-headline-sm text-primary font-bold"
                    id="breakdown-total"
                  >
                    ${selectedTreatment.price.toFixed(2)}
                  </span>
                </div>

                {/* Abono Destacado (50%) */}
                <div className="p-space-md rounded-2xl bg-secondary-container text-on-secondary-container shadow-sm flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-label-md text-label-md font-bold">
                      <span className="material-symbols-outlined text-[18px]">lock</span>
                      <span>Abono Requerido (50%):</span>
                    </div>
                    <span
                      className="font-headline-md text-headline-md font-bold"
                      id="breakdown-deposit"
                    >
                      ${depositAmount}
                    </span>
                  </div>
                  <p className="font-label-sm text-label-sm opacity-90">
                    Este monto aparta tu terapeuta, cabina y fecha en agenda.
                  </p>
                </div>

                <div className="p-space-md rounded-2xl bg-surface-container flex justify-between items-center">
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    Saldo Restante (en Local)
                  </span>
                  <span
                    className="font-headline-sm text-headline-sm text-primary font-bold"
                    id="breakdown-remaining"
                  >
                    ${remainingAmount}
                  </span>
                </div>
              </div>

              <div className="flex gap-space-xs">
                <button
                  className="w-1/3 h-12 rounded-full bg-surface-container text-on-surface font-label-md text-label-md hover:bg-surface-variant transition-colors cursor-pointer"
                  onClick={() => setCurrentStep(2)}
                  type="button"
                >
                  Atrás
                </button>
                <button
                  className="flex-1 h-12 rounded-full bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-space-xs shadow-sm hover:bg-primary-container active:scale-[0.99] transition-all cursor-pointer"
                  onClick={() => setCurrentStep(4)}
                  type="button"
                >
                  <span>Datos Bancarios</span>
                  <span className="material-symbols-outlined text-[20px]">
                    arrow_forward
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* PASO 4: DATOS BANCARIOS OFICIALES */}
          {currentStep === 4 && (
            <div className="wizard-pane flex flex-col" id="wizard-step-4">
              <div className="flex items-center gap-space-xs mb-space-xs text-primary">
                <span className="material-symbols-outlined text-[20px]">
                  account_balance
                </span>
                <span className="font-headline-sm text-headline-sm">
                  Paso 4: Datos para Pago
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
                Realiza el pago del abono (50%: ${depositAmount}) mediante Pago Móvil o Transferencia:
              </p>

              <div className="bg-surface-container-low p-space-md rounded-2xl mb-space-md flex flex-col gap-space-sm">
                {/* Bancos Autorizados con botones de copiar */}
                <div className="flex flex-col gap-2 pb-2 border-b border-outline-variant/20">
                  <div className="flex items-center justify-between">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Bancos Autorizados (Pago Móvil):
                    </span>
                    <span className="font-label-sm text-label-sm text-primary font-bold">
                      0108 / 0102
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {/* Banco 0108 - Provincial */}
                    <div className="flex items-center justify-between bg-surface-container-lowest p-2 rounded-xl shadow-2xs border border-outline-variant/20">
                      <div className="flex flex-col ml-1">
                        <span className="text-[12px] font-bold text-primary flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px]">account_balance</span>
                          0108 - Provincial
                        </span>
                        <span className="text-[11px] text-on-surface-variant font-mono font-medium">
                          Código: 0108
                        </span>
                      </div>
                      <button
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 active:scale-95 transition-all cursor-pointer ${
                          copiedBank0108
                            ? "bg-secondary-container text-on-secondary-container"
                            : "bg-surface-container text-primary hover:bg-surface-variant"
                        }`}
                        onClick={() => copyToClipboard("0108", "bank0108")}
                        type="button"
                        title="Copiar código 0108"
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          {copiedBank0108 ? "check" : "content_copy"}
                        </span>
                        <span>{copiedBank0108 ? "Copiado" : "Copiar"}</span>
                      </button>
                    </div>

                    {/* Banco 0102 - Venezuela */}
                    <div className="flex items-center justify-between bg-surface-container-lowest p-2 rounded-xl shadow-2xs border border-outline-variant/20">
                      <div className="flex flex-col ml-1">
                        <span className="text-[12px] font-bold text-primary flex items-center gap-1">
                          <span className="material-symbols-outlined text-[15px]">account_balance</span>
                          0102 - Venezuela
                        </span>
                        <span className="text-[11px] text-on-surface-variant font-mono font-medium">
                          Código: 0102
                        </span>
                      </div>
                      <button
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 active:scale-95 transition-all cursor-pointer ${
                          copiedBank0102
                            ? "bg-secondary-container text-on-secondary-container"
                            : "bg-surface-container text-primary hover:bg-surface-variant"
                        }`}
                        onClick={() => copyToClipboard("0102", "bank0102")}
                        type="button"
                        title="Copiar código 0102"
                      >
                        <span className="material-symbols-outlined text-[14px]">
                          {copiedBank0102 ? "check" : "content_copy"}
                        </span>
                        <span>{copiedBank0102 ? "Copiado" : "Copiar"}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-outline-variant/20">
                  <span className="font-label-sm text-label-sm text-on-surface-variant">
                    Titular de la Cuenta:
                  </span>
                  <span className="font-label-md text-label-md font-bold text-on-surface">
                    Miriam Martínez
                  </span>
                </div>

                {/* Cédula con botón de copiar */}
                <div className="flex items-center justify-between bg-surface-container-lowest p-space-xs rounded-xl shadow-xs border border-outline-variant/20">
                  <div className="flex flex-col ml-1">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Cédula de Identidad:
                    </span>
                    <span
                      className="font-label-md text-label-md font-bold text-primary font-mono text-base"
                      id="rif-text"
                    >
                      12277190
                    </span>
                  </div>
                  <button
                    className={`px-space-md py-1.5 rounded-lg font-label-sm text-label-sm font-semibold flex items-center gap-1 active:scale-95 transition-all cursor-pointer ${
                      copiedRif
                        ? "bg-secondary-container text-on-secondary-container"
                        : "bg-surface-container text-primary hover:bg-surface-variant"
                    }`}
                    onClick={() => copyToClipboard("12277190", "rif")}
                    type="button"
                    title="Copiar Cédula 12277190"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {copiedRif ? "check" : "content_copy"}
                    </span>
                    <span>{copiedRif ? "Copiado" : "Copiar"}</span>
                  </button>
                </div>

                {/* Teléfono Pago Móvil con botón de copiar */}
                <div className="flex items-center justify-between bg-surface-container-lowest p-space-xs rounded-xl shadow-xs border border-outline-variant/20">
                  <div className="flex flex-col ml-1">
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      Teléfono Pago Móvil:
                    </span>
                    <span
                      className="font-label-md text-label-md font-bold text-primary font-mono text-base"
                      id="phone-text"
                    >
                      04125199036
                    </span>
                  </div>
                  <button
                    className={`px-space-md py-1.5 rounded-lg font-label-sm text-label-sm font-semibold flex items-center gap-1 active:scale-95 transition-all cursor-pointer ${
                      copiedPhone
                        ? "bg-secondary-container text-on-secondary-container"
                        : "bg-surface-container text-primary hover:bg-surface-variant"
                    }`}
                    onClick={() => copyToClipboard("04125199036", "phone")}
                    type="button"
                    title="Copiar Teléfono 04125199036"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {copiedPhone ? "check" : "content_copy"}
                    </span>
                    <span>{copiedPhone ? "Copiado" : "Copiar"}</span>
                  </button>
                </div>
              </div>

              <div className="p-space-xs rounded-xl bg-secondary-container/70 text-on-secondary-container flex items-center gap-space-xs mb-space-md border border-secondary-container">
                <span className="material-symbols-outlined text-primary text-[20px] shrink-0">
                  info
                </span>
                <p className="font-label-sm text-label-sm leading-tight">
                  Por favor, toma una captura legible de la transacción para adjuntarla en el siguiente paso.
                </p>
              </div>

              <div className="flex gap-space-xs">
                <button
                  className="w-1/3 h-12 rounded-full bg-surface-container text-on-surface font-label-md text-label-md hover:bg-surface-variant transition-colors cursor-pointer"
                  onClick={() => setCurrentStep(3)}
                  type="button"
                >
                  Atrás
                </button>
                <button
                  className="flex-1 h-12 rounded-full bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-space-xs shadow-sm hover:bg-primary-container active:scale-[0.99] transition-all cursor-pointer"
                  onClick={() => setCurrentStep(5)}
                  type="button"
                >
                  <span>Subir Comprobante</span>
                  <span className="material-symbols-outlined text-[20px]">
                    arrow_forward
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* PASO 5: FORMULARIO DE CONFIRMACIÓN Y COMPROBANTE */}
          {currentStep === 5 && (
            <div className="wizard-pane flex flex-col" id="wizard-step-5">
              <div className="flex items-center gap-space-xs mb-space-xs text-primary">
                <span className="material-symbols-outlined text-[20px]">
                  verified
                </span>
                <span className="font-headline-sm text-headline-sm">
                  Paso 5: Confirma tu Cita
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
                Ingresa tus datos y adjunta el comprobante del 50% (${depositAmount}):
              </p>

              <form
                className="flex flex-col gap-space-sm"
                id="booking-confirmation-form"
                onSubmit={handleSubmit}
              >
                <div>
                  <label
                    className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-1 block"
                    htmlFor="client-name"
                  >
                    Nombre Completo *
                  </label>
                  <input
                    className="w-full h-12 px-space-md rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                    id="client-name"
                    placeholder="Ej. Camila Morales"
                    required
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                  />
                </div>

                <div>
                  <label
                    className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-1 block"
                    htmlFor="client-phone"
                  >
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    className="w-full h-12 px-space-md rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                    id="client-phone"
                    placeholder="Ej. 0414 1234567"
                    required
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                  />
                </div>

                <div>
                  <label
                    className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-1 block"
                    htmlFor="client-ref"
                  >
                    Nº de Referencia Bancaria (6+ dígitos) *
                  </label>
                  <input
                    className="w-full h-12 px-space-md rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary shadow-sm"
                    id="client-ref"
                    minLength={6}
                    placeholder="Ej. 784920"
                    required
                    type="text"
                    value={clientRef}
                    onChange={(e) => setClientRef(e.target.value)}
                  />
                </div>

                {/* Comprobante Dropzone */}
                <div>
                  <label className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider mb-1 block">
                    Comprobante de Pago (Capture de Pantalla) *
                  </label>
                  <div
                    className="relative flex flex-col items-center justify-center p-space-md rounded-2xl bg-surface-container-low border-2 border-dashed border-outline-variant/40 text-center hover:bg-surface-variant/30 transition-colors cursor-pointer"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleDrop}
                  >
                    <input
                      accept="image/*,.pdf"
                      className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
                      id="client-receipt"
                      onChange={handleFileChange}
                      required={!receiptFile && !uploadedReceiptUrl}
                      type="file"
                    />
                    {!receiptFile ? (
                      <div
                        className="flex flex-col items-center pointer-events-none"
                        id="receipt-preview-box"
                      >
                        <span className="material-symbols-outlined text-[36px] text-primary mb-1">
                          add_photo_alternate
                        </span>
                        <span className="font-label-md text-label-md font-semibold text-primary">
                          Toca aquí para adjuntar tu capture o foto
                        </span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
                          Se generará el enlace directo para que la Lic. Miriam lo abra en WhatsApp
                        </span>
                      </div>
                    ) : (
                      <div
                        className="flex flex-col items-center pointer-events-none"
                        id="receipt-preview-active"
                      >
                        <span className="material-symbols-outlined text-[32px] text-secondary mb-1">
                          check_circle
                        </span>
                        <span
                          className="font-label-md text-label-md font-bold text-on-surface truncate max-w-[280px]"
                          id="receipt-filename"
                        >
                          {receiptFile.name}
                        </span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant">
                          {(receiptFile.size / 1024).toFixed(0)} KB
                        </span>

                        {isUploadingReceipt ? (
                          <div className="flex items-center gap-1.5 mt-2 px-3 py-1 bg-amber-500/10 text-amber-800 dark:text-amber-300 rounded-full text-xs font-semibold animate-pulse">
                            <span className="material-symbols-outlined text-[16px] animate-spin">sync</span>
                            <span>Generando enlace de la imagen para WhatsApp...</span>
                          </div>
                        ) : uploadedReceiptUrl ? (
                          <div className="flex items-center gap-1.5 mt-2 px-3 py-1 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 rounded-full text-xs font-semibold">
                            <span className="material-symbols-outlined text-[16px]">link</span>
                            <span>Enlace del capture listo para WhatsApp</span>
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-space-xs mt-space-xs">
                  <button
                    className="w-1/3 h-12 rounded-full bg-surface-container text-on-surface font-label-md text-label-md hover:bg-surface-variant transition-colors cursor-pointer"
                    onClick={() => setCurrentStep(4)}
                    type="button"
                  >
                    Atrás
                  </button>
                  <button
                    className="flex-1 h-12 rounded-full bg-primary text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-space-xs shadow-md active:scale-95 hover:bg-primary-container transition-all cursor-pointer"
                    type="submit"
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      task_alt
                    </span>
                    <span>Confirmar Reserva</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* PANTALLA DE ÉXITO FINAL */}
          {currentStep === 6 && (
            <div
              className="wizard-pane flex flex-col items-center text-center py-space-md animate-fadeIn"
              id="wizard-step-success"
            >
              <div className="w-16 h-16 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center mb-space-md shadow-md">
                <span className="material-symbols-outlined text-[36px]">spa</span>
              </div>
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary font-bold">
                ¡Solicitud Recibida!
              </span>
              <h3 className="font-headline-lg-mobile text-headline-lg-mobile text-primary tracking-tight mt-1 mb-space-xs">
                Tu Cita ha sido Agendada
              </h3>
              <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md leading-relaxed">
                Hemos validado tu comprobante del abono inicial. Tu código único de cita es:
              </p>

              <div className="px-space-lg py-2 rounded-2xl bg-surface-container text-primary font-headline-sm text-headline-sm font-bold tracking-widest mb-space-md border border-outline-variant/30">
                {bookingCode}
              </div>

              {/* Summary details card */}
              <div className="w-full bg-surface-container-low p-space-sm rounded-xl mb-space-md text-left text-body-sm text-on-surface-variant">
                <div className="flex justify-between py-1 border-b border-outline-variant/10">
                  <span className="font-semibold text-primary">Tratamiento:</span>
                  <span>{selectedTreatment.name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-outline-variant/10">
                  <span className="font-semibold text-primary">Fecha &amp; Hora:</span>
                  <span>
                    {selectedDate} • {selectedTimeSlot}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-outline-variant/10">
                  <span className="font-semibold text-primary">Abonado (50%):</span>
                  <span className="font-bold text-primary">${depositAmount}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="font-semibold text-primary">Restante en Cabina:</span>
                  <span>${remainingAmount}</span>
                </div>
                {uploadedReceiptUrl && uploadedReceiptUrl.startsWith("http") && (
                  <div className="flex justify-between py-1.5 pt-2 border-t border-outline-variant/10 items-center">
                    <span className="font-semibold text-primary flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px] text-secondary">image</span>
                      Capture de Pago:
                    </span>
                    <a
                      href={uploadedReceiptUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-secondary hover:underline flex items-center gap-1 text-xs bg-secondary-container/40 px-2.5 py-1 rounded-lg"
                    >
                      <span>Ver imagen en grande</span>
                      <span className="material-symbols-outlined text-[13px]">open_in_new</span>
                    </a>
                  </div>
                )}
              </div>

              <p className="font-body-sm text-body-sm text-on-surface-variant mb-space-md">
                Miriam Martínez y el equipo te contactarán por WhatsApp para reconfirmar detalles preparatorios de tu sesión.
              </p>

              {currentUser && (
                <div className="w-full mb-space-md">
                  <PushNotificationButton
                    currentUser={currentUser}
                    variant="banner"
                    labelIdle="Activar Notificaciones"
                  />
                </div>
              )}

              <div className="w-full flex flex-col gap-space-xs">
                <a
                  className="w-full h-12 inline-flex items-center justify-center gap-space-xs rounded-full bg-primary text-on-primary font-label-lg text-label-lg shadow-sm hover:bg-primary-container transition-all"
                  href={`https://wa.me/584125199036?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    chat
                  </span>
                  <span>Notificar por WhatsApp Ahora</span>
                </a>
                <button
                  className="w-full h-11 inline-flex items-center justify-center gap-space-xs rounded-full bg-surface-container text-primary font-label-md text-label-md hover:bg-surface-variant transition-colors cursor-pointer"
                  onClick={resetWizard}
                  type="button"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    add_circle
                  </span>
                  <span>Hacer otra reserva</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
