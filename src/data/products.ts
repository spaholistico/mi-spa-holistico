export interface HolisticProduct {
  id: string;
  name: string;
  category: "Aromaterapia" | "Cuidado Facial" | "Cuidado Corporal" | "Herramientas" | "Nutrición";
  badge: string;
  price: number;
  presentation: string;
  shortDesc: string;
  description: string;
  ingredients: string;
  benefits: string[];
  howToUse: string;
  image: string;
  inStock: boolean;
}

export const HOLISTIC_PRODUCTS: HolisticProduct[] = [
  {
    id: "enzimas-recombinantes-3en1",
    name: "Tratamiento de Enzimas Recombinantes 3 en 1",
    category: "Cuidado Corporal",
    badge: "Reductor & Firmeza",
    price: 10.0,
    presentation: "Frasco ámbar 100 ml",
    shortDesc: "Tratamiento no invasivo para control del apetito, reducción de medidas, disminución de grasa localizada y mejora de la celulitis.",
    description: "Fórmula recombinante homeopática de alta precisión diseñada para el tratamiento coadyuvante de la obesidad, control de apetito y disolución de grasa localizada. Actúa de forma no invasiva con resultados precisos y localizados, mejorando la celulitis y suavizando cicatrices o fibrosis con triple beneficio: hidratación, firmeza y suavidad.",
    ingredients: "Cada 100ml contiene: Lypasa D30, D200; Collagenasa D30; Hyaluronidase D4. Elaborado por MundoHomeopatic C.A.",
    benefits: [
      "Disminución eficaz de grasa localizada y reducción de medidas",
      "Coadyuvante en tratamiento de obesidad y control del apetito",
      "Mejora visible de la celulitis y suavizado de cicatrices o fibrosis",
      "Tratamiento no invasivo con resultados precisos y localizados",
      "Triple acción dérmica: Hidratación, Firmeza y Suavidad"
    ],
    howToUse: "Aplicar en las zonas corporales con grasa localizada o celulitis mediante masaje suave circular o como complemento en protocolos terapéuticos de cabina. Consultar con la terapeuta Miriam Martínez para una guía personalizada.",
    image: "/enzimas-recombinantes.jpg",
    inStock: true
  },
  {
    id: "sueroterapia-nad-asesoria",
    name: "Sueroterapia NAD+ con Asesoría Nutricional",
    category: "Nutrición",
    badge: "Vitalidad & Detox",
    price: 15.0,
    presentation: "Aplicación de Suero NAD+ + Asesoría Nutricional",
    shortDesc: "Terapia celular antioxidante con Nicotinamida Adenina Dinucleótido (NAD+) combinada con asesoría nutricional integrativa.",
    description: "Tratamiento de medicina biológica y revitalización celular con NAD+ (Nicotinamida Adenina Dinucleótido) complementado con sesión de asesoría nutricional personalizada. Recarga tu energía a nivel mitocondrial, desintoxica profundamente el organismo, neutraliza radicales libres y optimiza la función metabólica y el rendimiento mental.",
    ingredients: "Fórmula homeopática estéril NAD+ (Nicotinamida Adenina Dinucleótido) de grado terapéutico elaborada por BIO-HOMEOS Salud Vital Venezuela, micronutrientes celulares y protocolo nutricional personalizado.",
    benefits: [
      "Potente antioxidante y eliminación de radicales libres",
      "Refuerzo integral del sistema inmunológico",
      "Aumento significativo de energía y reducción de fatiga y estrés",
      "Detoxificación profunda del organismo y balance metabólico",
      "Mejora del rendimiento físico, cognitivo y mental",
      "Rejuvenecimiento celular profundo desde el interior",
      "Incluye aplicación profesional y asesoría nutricional guiada"
    ],
    howToUse: "Aplicación realizada por la Enfermera Terapeuta Miriam Martínez en cabina estéril. Incluye anamnesis metabólica, infusión biológica guiada y pautas nutricionales personalizadas.",
    image: "/sueroterapia-nad.jpg",
    inStock: true
  },
  {
    id: "terapia-neural-procaplus-masajes",
    name: "Terapia Neural Procaplus 2% con Masaje Terapéutico",
    category: "Cuidado Corporal",
    badge: "Columna & Muscular",
    price: 15.0,
    presentation: "Sesión Terapia Neural + Masaje Descontracturante",
    shortDesc: "Tratamiento integrativo con Procaplus 2% combinado con terapia de masajes para patologías de la columna vertebral y alivio muscular.",
    description: "Medicina biorreguladora que se conecta con el sistema nervioso para restaurar el equilibrio bioeléctrico del cuerpo y sanar desde la raíz. Indicada especialmente para patologías de la columna vertebral (hernias, lumbalgia, ciática, cervicalgia) y contracturas musculares crónicas. Incluye sesión de masaje terapéutico descontracturante para potenciar la relajación miofascial y desinflamación profunda.",
    ingredients: "Solución homeopática estéril Procaplus al 2% (Procainum dilución terapéutica biorreguladora) elaborada por Bio-Homeos C.A. combinada con óleos botánicos antiinflamatorios.",
    benefits: [
      "Alivio profundo y focalizado del dolor en la columna vertebral (cervical, dorsal y lumbar)",
      "Tratamiento eficaz de contracturas musculares severas, ciática y espasmos",
      "Restaura el equilibrio bioeléctrico del sistema nervioso autónomo",
      "Desinflamación profunda sin efectos secundarios adversos",
      "Incluye sesión completa de terapia de masajes manuales localizados",
      "Aplicación realizada por la Enfermera Terapeuta Miriam Martínez"
    ],
    howToUse: "Aplicación de micropápulas en puntos gatillo o segmentos metaméricos de la columna, seguida de masaje descontracturante profundo en cabina para una máxima recuperación articular y muscular.",
    image: "/terapia-neural-procaplus.jpg",
    inStock: true
  },
  {
    id: "aceite-geotermal-lavanda",
    name: "Aceite Geotermal de Lavanda Silvestre & Romero",
    category: "Cuidado Corporal",
    badge: "Bestseller Spa",
    price: 22.0,
    presentation: "Frasco ámbar 100 ml con gotero",
    shortDesc: "Elixir botánico de masaje en caliente formulado con aceites prensados en frío y lavanda de altura.",
    description: "Inspirado en nuestro protocolo geotermal, este óleo corporal nutre profundamente los tejidos mientras alivia la tensión muscular y calma el sistema nervioso.",
    ingredients: "Aceite de almendras dulces, aceite de jojoba prensado en frío, aceite esencial de lavanda silvestre (Lavandula angustifolia), extracto botánico de romero y vitamina E natural.",
    benefits: [
      "Relajación muscular profunda y alivio de contracturas",
      "Nutrición dérmica sedosa sin sensación grasa",
      "Efecto ansiolítico y aroma terapéutico para antes de dormir"
    ],
    howToUse: "Entibiar unas gotas en las palmas de las manos e inhalar profundamente. Masajear en cuello, hombros y espalda con movimientos circulares ascendentes.",
    image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=700&q=80",
    inStock: true
  },
  {
    id: "serum-calendula-rosamosqueta",
    name: "Sérum Facial Celular Caléndula & Rosa Mosqueta",
    category: "Cuidado Facial",
    badge: "Dermo-Botánica",
    price: 28.0,
    presentation: "Frasco dosificador 30 ml",
    shortDesc: "Potente concentrado regenerador rico en antioxidantes, ácido hialurónico vegetal y carotenoides.",
    description: "Fórmula de alta pureza creada para restaurar la elasticidad, difuminar líneas finas y devolver la luminosidad natural sin obstruir los poros.",
    ingredients: "Aceite virgen de rosa mosqueta bio, macerado de flor de caléndula, ácido hialurónico de bajo peso molecular, extracto de té verde y escualano vegetal.",
    benefits: [
      "Regeneración y firmeza celular dérmica",
      "Calma rojeces e irritaciones en pieles sensibles",
      "Atenúa líneas de expresión y aporta brillo radiante"
    ],
    howToUse: "Aplicar 3-4 gotas sobre rostro y cuello limpio, presionando suavemente con la yema de los dedos hasta su total absorción, mañana y noche.",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=700&q=80",
    inStock: true
  },
  {
    id: "kit-facial-kobido-guasha",
    name: "Set Escultor Gua Sha de Cuarzo Rosa Natural",
    category: "Herramientas",
    badge: "Edición Limitada",
    price: 32.0,
    presentation: "Gua Sha de cuarzo rosa auténtico + funda de lino orgánico",
    shortDesc: "Piedra tallada en cuarzo rosa 100% genuino para drenaje linfático facial y lifting manual.",
    description: "Herramienta ancestral con bordes ergonómicos diseñados para liberar adherencias fasciales, esculpir el contorno mandibular y reducir bolsas perioculares.",
    ingredients: "Cuarzo rosa natural de extracción ética, tallado y pulido artesanalmente sin polímeros sintéticos.",
    benefits: [
      "Drenaje de líquidos y desinflamación periocular",
      "Estimulación de la producción de colágeno natural",
      "Definición del óvalo facial y pómulos"
    ],
    howToUse: "Usar siempre con un aceite o sérum facial. Deslizar la piedra con un ángulo de 15 grados desde el centro del rostro hacia las sienes y orejas.",
    image: "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=700&q=80",
    inStock: true
  },
  {
    id: "bruma-aromaterapia-bergamota",
    name: "Bruma Áurica Bergamota, Azahar & Cedro",
    category: "Aromaterapia",
    badge: "Atmósfera Zen",
    price: 18.0,
    presentation: "Atomizador fino 120 ml",
    shortDesc: "Rocío aromaterapéutico para equilibrar la mente, refrescar almohadas y purificar espacios.",
    description: "Sinergia de hidrolatos botánicos y aceites esenciales puros creada para inducir estados de serenidad mental y armonía sensorial inmediata.",
    ingredients: "Hidrolato puro de azahar, agua destilada floral, aceites esenciales de bergamota de Calabria (sin furanocumarinas), incienso y cedro del Atlas.",
    benefits: [
      "Dispersa el estrés mental y favorece la concentración",
      "Perfuma naturalmente almohadas y ambiente sin químicos artificiales",
      "Crea un santuario de paz instantáneo en casa o la oficina"
    ],
    howToUse: "Pulverizar a 30 cm sobre el rostro con los ojos cerrados, o sobre sábanas, almohada y entorno meditativo.",
    image: "https://images.unsplash.com/photo-1608528577891-9855f4c864e3?auto=format&fit=crop&w=700&q=80",
    inStock: true
  },
  {
    id: "balsamo-arnica-eucalipto",
    name: "Bálsamo Descontracturante Árnica & Eucalipto",
    category: "Cuidado Corporal",
    badge: "Terapéutico",
    price: 20.0,
    presentation: "Tarro botánico de vidrio 60 g",
    shortDesc: "Pomada balsámica concentrada con efecto calor-frío para tensión cervical, lumbar y fatiga.",
    description: "Preparación fitoterapéutica con alta concentración de árnica montana y alcanfor natural para aliviar sobrecargas musculares y articulaciones fatigadas.",
    ingredients: "Cera alba pura, manteca de karité salvaje, extracto oleoso concentrado de árnica montana, aceites esenciales de eucalipto radiata, menta piperita y clavo de olor.",
    benefits: [
      "Alivio focalizado en cuello, espalda y hombros",
      "Sensación descongestionante y antiinflamatoria rápida",
      "Ideal post-entrenamiento o jornadas prolongadas de oficina"
    ],
    howToUse: "Aplicar una pequeña cantidad sobre la zona cargada y masajear vigorosamente con los nudillos hasta sentir el estímulo térmico.",
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=700&q=80",
    inStock: true
  },
  {
    id: "sales-marinas-magnesio",
    name: "Sales Termales de Inmersión con Magnesio & Rosa",
    category: "Cuidado Corporal",
    badge: "Detox & Calma",
    price: 16.0,
    presentation: "Bolsa kraft biodegradable 400 g",
    shortDesc: "Cristales de sal marina ancestral y sulfato de magnesio infusionados con pétalos de rosa y lavanda.",
    description: "Baño remineralizante que ayuda a drenar toxinas, deshinchar piernas cansadas y relajar la musculatura tras una jornada extenuante.",
    ingredients: "Sal marina virgen sin refinar, sulfato de magnesio (sales de Epsom grado terapéutico), pétalos de rosa seca, lavanda silvestre y aceite de almendras.",
    benefits: [
      "Desinflamación de pies y piernas pesadas",
      "Absorción transdérmica de magnesio relajante",
      "Suaviza y exfolia suavemente la piel"
    ],
    howToUse: "Agregar 3 a 4 cucharadas soperas en una tina de baño caliente o en un pediluvio de pies. Sumergirse de 15 a 20 minutos.",
    image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=700&q=80",
    inStock: true
  },
  {
    id: "infusion-santuario-antiinflamatoria",
    name: "Infusión Botánica 'Santuario' Antiinflamatoria",
    category: "Nutrición",
    badge: "100% Orgánica",
    price: 15.0,
    presentation: "Bolsa hermética 100 g (aprox. 35 tazas)",
    shortDesc: "Mezcla de hojas medicinales y especias doradas diseñada por nuestra terapeuta nutricional.",
    description: "Blend de cúrcuma salvaje, jengibre de raíz, flores de manzanilla silvestre y anís estrellado que equilibra la digestión y desinflama el cuerpo desde el interior.",
    ingredients: "Raíz de cúrcuma seca, jengibre en trozos, flores enteras de manzanilla dulce, anís estrellado y hojas de menta orgánica.",
    benefits: [
      "Digestión ligera y alivio de hinchazón abdominal",
      "Efecto antiinflamatorio metabólico sistémico",
      "Sin cafeína, ideal para disfrutar por la tarde o noche"
    ],
    howToUse: "Infusionar 1 cucharadita en una taza con agua a 90°C durante 6 minutos tapada. Colar y disfrutar caliente o fría.",
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=700&q=80",
    inStock: true
  },
  {
    id: "copa-maderoterapia-facial",
    name: "Copa Sueca de Maderoterapia Facial Noble",
    category: "Herramientas",
    badge: "Técnica Ancestral",
    price: 24.0,
    presentation: "Madera de cedro pulida con acabado vegetal no tóxico",
    shortDesc: "Instrumento artesanal para estimulación circulatoria y modelado de pómulos y mentón.",
    description: "Diseñada anatómicamente para generar efecto de succión fisiológica que estimula la microcirculación cutánea y reafirma la musculatura facial.",
    ingredients: "Madera noble curada y pulida a mano con aceites vegetales biológicos selladores.",
    benefits: [
      "Oxigenación tisular inmediata",
      "Reafirmación de contorno mandibular y pómulos",
      "Facilita la penetración de principios activos botánicos"
    ],
    howToUse: "Usar siempre con abundante aceite facial. Efectuar maniobras de succión suave y barrido hacia los ganglios linfáticos retroauriculares.",
    image: "https://images.unsplash.com/photo-1519735777090-ec97164dc266?auto=format&fit=crop&w=700&q=80",
    inStock: true
  }
];

export const getStoredProducts = (): HolisticProduct[] => {
  if (typeof window === "undefined") return HOLISTIC_PRODUCTS;
  try {
    const saved = localStorage.getItem("msh_custom_products");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.warn("No se pudieron cargar los productos almacenados", e);
  }
  return HOLISTIC_PRODUCTS;
};

export const saveStoredProducts = (products: HolisticProduct[]): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("msh_custom_products", JSON.stringify(products));
  } catch (e) {
    console.warn("No se pudieron guardar los productos", e);
  }
};

export const resetStoredProducts = (): HolisticProduct[] => {
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem("msh_custom_products");
    } catch (e) {
      console.warn("Error al restablecer productos", e);
    }
  }
  return HOLISTIC_PRODUCTS;
};
