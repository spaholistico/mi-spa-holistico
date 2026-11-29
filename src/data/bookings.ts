export interface Booking {
  id: string;
  bookingCode: string; // Ej: #MSH-885
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  treatmentId: string;
  treatmentName: string;
  category?: string;
  date: string; // Formato YYYY-MM-DD
  timeSlot: string; // Ej: "09:00 AM", "11:00 AM", etc.
  price: number;
  deposit: number;
  paymentMethod: string; // Ej: "Pago Móvil", "Transferencia", "Efectivo"
  paymentRef: string;
  receiptUrl?: string;
  status: "pendiente" | "confirmada" | "cancelada";
  notes?: string;
  createdAt: string;
}

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: "book-sample-1",
    bookingCode: "#MSH-742",
    clientName: "Camila Morales",
    clientPhone: "0414-1234567",
    clientEmail: "camila.morales@gmail.com",
    treatmentId: "ventosaterapia-cupping",
    treatmentName: "Ventosaterapia Clínica & Descompresión Miofascial (Cupping)",
    category: "Área Terapias Especializadas & Bienestar",
    date: new Date(Date.now() + 86400000).toISOString().split("T")[0], // Mañana
    timeSlot: "11:00 AM",
    price: 30,
    deposit: 15,
    paymentMethod: "Pago Móvil Banesco",
    paymentRef: "982341",
    status: "confirmada",
    notes: "Paciente con tensión cervical y lumbar.",
    createdAt: new Date().toISOString(),
  },
  {
    id: "book-sample-2",
    bookingCode: "#MSH-885",
    clientName: "Andrea Salazar",
    clientPhone: "0412-9876543",
    clientEmail: "andrea.salazar@hotmail.com",
    treatmentId: "masajes-relajantes-piedras",
    treatmentName: "Masajes Relajantes con Piedras Calientes",
    category: "Área Masajes & Corporal",
    date: new Date(Date.now() + 172800000).toISOString().split("T")[0], // Pasado mañana
    timeSlot: "02:00 PM",
    price: 45,
    deposit: 22.5,
    paymentMethod: "Pago Móvil Mercantil",
    paymentRef: "451209",
    status: "pendiente",
    notes: "Reserva web pendiente de verificar abono.",
    createdAt: new Date().toISOString(),
  },
];

const STORAGE_KEY = "msh_bookings_store";

export const getStoredBookings = (): Booking[] => {
  if (typeof window === "undefined") return INITIAL_BOOKINGS;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.map((b: any, idx: number) => {
          let code = b.bookingCode;
          if (code && typeof code === "string") {
            code = code.replace("-2026-", "-");
          } else {
            const num = (b.id ? b.id.replace(/\D/g, "") : "").slice(-3) || (700 + idx).toString();
            code = `#MSH-${num}`;
          }
          return {
            ...b,
            bookingCode: code,
          };
        });
      }
    }
  } catch (e) {
    console.warn("No se pudieron cargar las reservas almacenadas", e);
  }
  return INITIAL_BOOKINGS;
};

export const saveStoredBookings = (bookings: Booking[]): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    window.dispatchEvent(new Event("msh_bookings_updated"));
  } catch (e) {
    console.warn("No se pudieron guardar las reservas", e);
  }
};

export const addStoredBooking = (booking: Booking): Booking[] => {
  const current = getStoredBookings();
  // Evitar duplicados por id o código
  const updated = [booking, ...current.filter((b) => b.id !== booking.id && b.bookingCode !== booking.bookingCode)];
  saveStoredBookings(updated);
  return updated;
};

export const confirmBooking = (id: string): Booking[] => {
  const current = getStoredBookings();
  const updated = current.map((b) =>
    b.id === id ? { ...b, status: "confirmada" as const } : b
  );
  saveStoredBookings(updated);
  return updated;
};

export const cancelOrReleaseBooking = (id: string): Booking[] => {
  const current = getStoredBookings();
  const updated = current.map((b) =>
    b.id === id ? { ...b, status: "cancelada" as const } : b
  );
  saveStoredBookings(updated);
  return updated;
};

export const updateStoredBooking = (id: string, partial: Partial<Booking>): Booking[] => {
  const current = getStoredBookings();
  const updated = current.map((b) =>
    b.id === id ? { ...b, ...partial } : b
  );
  saveStoredBookings(updated);
  return updated;
};

export const deleteStoredBooking = (id: string): Booking[] => {
  const current = getStoredBookings();
  const updated = current.filter((b) => b.id !== id);
  saveStoredBookings(updated);
  return updated;
};

export const getBlockedSlots = (date: string): string[] => {
  if (!date) return [];
  const bookings = getStoredBookings();
  return Array.from(
    new Set(
      bookings
        .filter((b) => b.date === date && b.status !== "cancelada")
        .map((b) => b.timeSlot)
    )
  );
};
