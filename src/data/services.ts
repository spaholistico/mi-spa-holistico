export interface Treatment {
  id: string;
  name: string;
  category: string;
  badge: string;
  price: number;
  deposit: number;
  duration: number; // in minutes
  consistsOf: string;
  benefits: string;
  idealFor?: string;
  image?: string;
}

export interface ServiceCategory {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  bgColor: string;
  badgeColor: string;
  image?: string;
  treatments: Treatment[];
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  {
    id: "accordion-area-1",
    title: "Área Masajes & Corporal",
    subtitle: "Terapias manuales, relajación y moldeado somático",
    icon: "self_improvement",
    bgColor: "bg-secondary-container/70 hover:bg-secondary-container/90 active:bg-secondary-container",
    badgeColor: "bg-secondary-container text-on-secondary-container",
    treatments: [
      {
        id: "masajes-relajantes-piedras",
        name: "Masajes Relajantes con Piedras Calientes",
        category: "Área Masajes & Corporal",
        badge: "Protocolo Geotermal",
        price: 45,
        deposit: 22.5,
        duration: 60,
        consistsOf: "Protocolo geotermal con piedras volcánicas y aceites esenciales de lavanda silvestre.",
        benefits: "Alivio de contracturas, descanso profundo y equilibrio del sistema nervioso.",
        idealFor: "Estrés crónico y sobrecarga física acumulada.",
        image: "/terapia-geotermal.jpg"
      },
      {
        id: "masajes-descontracturantes",
        name: "Masajes Descontracturantes",
        category: "Área Masajes & Corporal",
        badge: "Terapéutico Profundo",
        price: 40,
        deposit: 20.0,
        duration: 50,
        consistsOf: "Digitopresión profunda y liberación miofascial localizada con bálsamos botánicos de romero.",
        benefits: "Desactivación de puntos gatillo y liberación de tensión cervical y lumbar.",
        idealFor: "Sedentarismo, malas posturas o entrenamiento físico intenso."
      },
      {
        id: "masajes-reductores",
        name: "Masajes Reductores",
        category: "Área Masajes & Corporal",
        badge: "Moldeado Corporal",
        price: 35,
        deposit: 17.5,
        duration: 45,
        consistsOf: "Maniobras enérgicas de drenaje y activación metabólica con geles termogénicos botánicos.",
        benefits: "Reducción de medidas, activación de la microcirculación y moldeado armónico de silueta."
      },
      {
        id: "maderoterapia-holistica",
        name: "Maderoterapia Holística",
        category: "Área Masajes & Corporal",
        badge: "Técnica Ancestral",
        price: 40,
        deposit: 20.0,
        duration: 50,
        consistsOf: "Instrumentos anatómicos de madera noble para reafirmar y drenar tejido adiposo localizado.",
        benefits: "Tonificación cutánea, estimulación linfática y reducción visible de la celulitis."
      },
      {
        id: "drenaje-linfatico-manual",
        name: "Drenaje Linfático Manual",
        category: "Área Masajes & Corporal",
        badge: "Dermo-Linfático",
        price: 38,
        deposit: 19.0,
        duration: 60,
        consistsOf: "Bombeos rítmicos muy suaves y armónicos sobre las cadenas ganglionares linfáticas.",
        benefits: "Eliminación de toxinas, reducción de pesadez corporal y desinflamación postoperatoria."
      },
      {
        id: "inmersion-en-hielo",
        name: "Inmersión en Hielo (Ice Bath Terapéutico)",
        category: "Área Masajes & Corporal",
        badge: "Biohacking & Recuperación",
        price: 30,
        deposit: 15.0,
        duration: 30,
        consistsOf: "Crioterapia de inmersión en agua helada asistida con técnicas de respiración consciente tipo Wim Hof.",
        benefits: "Reseteo del sistema nervioso, boost dopaminérgico y potente desinflamación sistémica."
      }
    ]
  },
  {
    id: "accordion-area-2",
    title: "Área Cuidado Facial & Estética",
    subtitle: "Dermoestética natural, luminosidad y rejuvenecimiento celular",
    icon: "face",
    bgColor: "bg-primary-fixed/60 hover:bg-primary-fixed/80 active:bg-primary-fixed",
    badgeColor: "bg-primary-fixed text-on-primary-fixed",
    treatments: [
      {
        id: "masaje-facial-kobido",
        name: "Masaje Facial Kobido con Cuarzo",
        category: "Área Cuidado Facial & Estética",
        badge: "Lifting Tradicional",
        price: 35,
        deposit: 17.5,
        duration: 40,
        consistsOf: "Técnica milenaria japonesa de lifting manual combinada con gua sha de cuarzo rosa y sérums antioxidantes.",
        benefits: "Tonificación facial inmediata, drenaje de bolsas perioculares y reactivación del colágeno natural."
      },
      {
        id: "limpieza-facial-profunda",
        name: "Limpieza Facial Profunda Botánica",
        category: "Área Cuidado Facial & Estética",
        badge: "Higiene Dermo-Botánica",
        price: 35,
        deposit: 17.5,
        duration: 60,
        consistsOf: "Higiene dérmica con vapor de ozono botánico, peeling ultrasónico suave, extracción y mascarilla calmante de caléndula.",
        benefits: "Poros desobstruidos y purificados, luminosidad natural y pH equilibrado sin irritación."
      },
      {
        id: "aparatologia-facial",
        name: "Aparatología Facial Rejuvenecedora",
        category: "Área Cuidado Facial & Estética",
        badge: "Tecnología Cutánea",
        price: 45,
        deposit: 22.5,
        duration: 50,
        consistsOf: "Radiofrecuencia multipolar y electroporación de activos botánicos para densificar capas dérmicas profundas.",
        benefits: "Atenuación de líneas de expresión, efecto tensor duradero y firmeza dérmica."
      },
      {
        id: "aparatologia-abdominal",
        name: "Aparatología Abdominal Focalizada",
        category: "Área Cuidado Facial & Estética",
        badge: "Modelado Fisiológico",
        price: 40,
        deposit: 20.0,
        duration: 45,
        consistsOf: "Ultracavitación selectiva y gimnasia pasiva electroestimulante para compactar pared abdominal.",
        benefits: "Quema de grasa localizada, reafirmación tisular y drenaje asistido de fluidos."
      },
      {
        id: "aromaterapia-pura",
        name: "Inmersión en Aromaterapia Pura",
        category: "Área Cuidado Facial & Estética",
        badge: "Sinergia Botánica",
        price: 25,
        deposit: 12.5,
        duration: 40,
        consistsOf: "Terapia olfativa de grado terapéutico con bergamota, lavanda y eucalipto acompañada de masaje cráneo-cervical.",
        benefits: "Calma la ansiedad, alivia jaquecas tensionales y descongestiona vías respiratorias."
      }
    ]
  },
  {
    id: "accordion-area-3",
    title: "Área Terapias Especializadas & Bienestar",
    subtitle: "Salud biomecánica, nutrición integrativa y cuidado podal clínico",
    icon: "medical_services",
    bgColor: "bg-sky-100 hover:bg-sky-200/80 active:bg-sky-200",
    badgeColor: "bg-primary text-on-primary",
    treatments: [
      {
        id: "ventosaterapia-cupping",
        name: "Ventosaterapia Clínica & Descompresión Miofascial (Cupping)",
        category: "Área Terapias Especializadas & Bienestar",
        badge: "Terapia de Vacío & Columna",
        price: 30,
        deposit: 15.0,
        duration: 45,
        image: "/ventosaterapia-cupping.jpg",
        consistsOf: "Técnica milenaria y terapéutica no invasiva con campanas de succión neumática colocadas estratégicamente a lo largo de la columna vertebral y cadenas musculares. El vacío generado moviliza la sangre estancada, desadherencia la fascia profunda y oxigena intensamente los tejidos.",
        benefits: "Alivio rápido de contracturas y dolores crónicos de espalda, descompresión de la columna, aumento del flujo sanguíneo y desintoxicación celular.",
        idealFor: "Dolor dorsal y lumbar, rigidez en la columna, tensión por estrés, sedentarismo y recuperación muscular profunda."
      },
      {
        id: "curacion-especializada-heridas",
        name: "Curación Especializada de Heridas (Lic. Mirian Martínez)",
        category: "Área Terapias Especializadas & Bienestar",
        badge: "Enfermería Especializada",
        price: 10,
        deposit: 5.0,
        duration: 45,
        image: "/curaciones-especializadas.jpg",
        consistsOf: "Atención clínica avanzada por la Lic. Mirian Martínez (Enfermera Especialista en Curas de Heridas). Protocolos estériles para curas de pie diabético, úlceras, quemaduras, heridas operatorias y asesoría en patologías crónicas. (Desde 10€ en adelante, sujeto a evaluación del tejido).",
        benefits: "Asepsia rigurosa, desbridamiento suave, aceleración de la cicatrización tisular, prevención de infecciones y alivio del dolor.",
        idealFor: "Pie diabético, úlceras vasculares o de presión, quemaduras y heridas posoperatorias que ameritan cuidado profesional preparado."
      },
      {
        id: "fisioterapia-rehabilitacion",
        name: "Fisioterapia & Rehabilitación Bio-funcional",
        category: "Área Terapias Especializadas & Bienestar",
        badge: "Biomecánica & Postura",
        price: 45,
        deposit: 22.5,
        duration: 60,
        consistsOf: "Evaluación postural integral, movilizaciones pasivas, estiramientos miofasciales y descompresión articular guiada.",
        benefits: "Alivio de lumbalgias, ciática y recuperación inmediata del rango óptimo de movimiento articular."
      },
      {
        id: "podologia-clinica",
        name: "Podología Clínica & Terapéutica",
        category: "Área Terapias Especializadas & Bienestar",
        badge: "Salud Podal Clínica",
        price: 30,
        deposit: 15.0,
        duration: 50,
        consistsOf: "Tratamiento higiénico-sanitario profundo del pie, remoción de callosidades, profilaxis ungueal y masaje podal reflejo con aceites antisépticos.",
        benefits: "Alivio inmediato del dolor al caminar, erradicación de molestias y salud preventiva del pie."
      },
      {
        id: "asesoria-nutricional",
        name: "Asesoría Nutricional Holística & Antiinflamatoria",
        category: "Área Terapias Especializadas & Bienestar",
        badge: "Nutrición Funcional",
        price: 40,
        deposit: 20.0,
        duration: 45,
        consistsOf: "Anamnesis metabólica, plan de hábitos antiinflamatorios y equilibrio digestivo adaptado a tu estilo de vida.",
        benefits: "Deshinchazón abdominal, más vitalidad diaria y balance hormonal y metabólico sustentable."
      }
    ]
  }
];

export const ALL_TREATMENTS: Treatment[] = SERVICE_CATEGORIES.flatMap(cat => cat.treatments);

export const getStoredServices = (): ServiceCategory[] => {
  if (typeof window === "undefined") return SERVICE_CATEGORIES;
  try {
    const saved = localStorage.getItem("msh_custom_services");
    if (saved) {
      const parsed: ServiceCategory[] = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        let hasModified = false;
        // Sanitize any deprecated emerald green or old classes for Area 3 to celestial blue
        const sanitized = parsed.map((cat) => {
          if (
            cat.id === "accordion-area-3" ||
            (cat.bgColor && (cat.bgColor.includes("emerald") || cat.bgColor.includes("green") || cat.bgColor.includes("tertiary")))
          ) {
            hasModified = true;
            return {
              ...cat,
              bgColor: "bg-sky-100 hover:bg-sky-200/80 active:bg-sky-200",
              badgeColor: "bg-primary text-on-primary",
            };
          }
          return cat;
        });

        if (hasModified) {
          try {
            localStorage.setItem("msh_custom_services", JSON.stringify(sanitized));
          } catch {}
        }
        return sanitized;
      }
    }
  } catch (e) {
    console.warn("No se pudieron cargar los servicios almacenados", e);
  }
  return SERVICE_CATEGORIES;
};

export const saveStoredServices = (categories: ServiceCategory[]): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("msh_custom_services", JSON.stringify(categories));
  } catch (e) {
    console.warn("No se pudieron guardar los servicios", e);
  }
};

export const resetStoredServices = (): ServiceCategory[] => {
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem("msh_custom_services");
    } catch (e) {
      console.warn("Error al restablecer servicios", e);
    }
  }
  return SERVICE_CATEGORIES;
};
