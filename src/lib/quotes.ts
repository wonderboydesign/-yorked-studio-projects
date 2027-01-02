// Cotizaciones: estructura del contenido y plantillas por defecto, tomadas
// de las propuestas que el estudio ya envía (wonderboy.mx/propuestas/…).

export type ProspectStage = "new" | "quoted" | "negotiating" | "won" | "lost";

export const PROSPECT_STAGES: { key: ProspectStage; label: string }[] = [
  { key: "new", label: "Nuevo" },
  { key: "quoted", label: "Cotizado" },
  { key: "negotiating", label: "En negociación" },
  { key: "won", label: "Ganado" },
  { key: "lost", label: "Perdido" },
];

export type QuoteStatus = "draft" | "sent" | "viewed" | "approved" | "rejected";

export const QUOTE_STATUS_LABELS: Record<QuoteStatus, string> = {
  draft: "Borrador",
  sent: "Enviada",
  viewed: "Vista por el cliente",
  approved: "Aprobada",
  rejected: "Rechazada",
};

export interface Prospect {
  id: string;
  brandName: string;
  contact: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  source: string | null;
  category: string | null;
  needs: string | null;
  budget: string | null;
  stage: ProspectStage;
  lostReason: string | null;
  notes: string | null;
  projectId: string | null;
  scheduledAt: string | null;
  createdAt: string;
  updatedAt: string;
  quotes?: QuoteSummary[];
  // Pendientes por revisar (solo clientes ganados): se calculan en el servidor
  alerts?: { id: string; level: "late" | "todo" | "info"; text: string }[];
}

export interface QuoteSummary {
  id: string;
  token: string;
  status: QuoteStatus;
  viewCount: number;
  firstViewedAt: string | null;
  lastViewedAt: string | null;
  approvedAt: string | null;
  approvedOption: string | null;
  // Comprobante del anticipo que sube el cliente desde la propuesta
  receiptUrl: string | null;
  receiptAt: string | null;
  wantsInvoice: boolean | null;
  createdAt: string;
  updatedAt: string;
}

export interface Quote extends QuoteSummary {
  prospectId: string;
  content: QuoteContent;
  approvedName: string | null;
  approvedEmail: string | null;
  approvedNote: string | null;
}

export interface QuotePhase {
  number: string; // "01"
  name: string; // "Brand Intelligence"
  subtitle: string; // "Briefing & Research"
  description: string;
  items: string[];
  duration: string; // "1 semana"
}

export interface QuoteOption {
  key: string; // "A"
  name: string; // "Identidad de Marca"
  phases: string; // "Fase 01 + 02 + 03 + 04"
  price: number; // MXN, sin IVA
  duration: string; // "5–6 semanas"
  features: string[];
  note: string; // "El alcance que recomendamos…"
  recommended: boolean;
}

export interface QuoteExtra {
  name: string;
  price: string; // texto libre: "$6,000 MXN + derechos"
}

export interface QuoteNote {
  title: string;
  body: string;
}

export interface QuoteContent {
  brandName: string; // "Matcha Bar"
  brandLine1: string; // primera línea del título grande: "Matcha"
  brandLine2: string; // segunda línea, en color de acento: "Bar."
  accent: string; // color de acento, ej. "#6f8f3f"
  dark: string; // fondo del cierre, ej. "#3d4c22"
  service: string; // "Brand System"
  summary: string; // "Diseño de identidad y sistema de marca para Matcha Bar."
  category: string; // "el matcha" — se usa en "En una categoría como …"
  touchpoints: string; // "en barra, en vaso, en empaque y en digital"
  issuedAt: string; // ISO de la fecha de emisión
  validDays: number;
  earlyDays: number;
  earlyDiscount: number; // %
  // % que se ganó el cliente por aprobar a tiempo; lo guarda el servidor al
  // aprobar. Sin valor (aprobadas antes de este cambio) = precio completo
  approvedDiscount?: number;
  advancePercent: number; // anticipo, %
  // Segundo pago opcional, %; 0 o vacío = solo anticipo y contraentrega
  secondPercent?: number;
  secondWhen?: string; // cuándo se cobra: "al presentar la identidad"
  weeks: string; // "6–7"
  phases: QuotePhase[];
  options: QuoteOption[];
  extras: QuoteExtra[];
  notes: QuoteNote[];
  visionPoints: string[];
  // Lo que el cliente tiene que poner de su parte; vacío = no se muestra
  needs?: string[];
  // Trabajos relacionados que muestra esta propuesta; vacío = todos
  workIds?: string[];
  // Sección "Hola"; cada campo vacío usa el texto normal (ver helloText)
  hello?: QuoteHello;
}

export interface QuoteHello {
  names?: string; // a quién saluda: "Ana y Luis"; vacío = sin nombres
  title?: string; // título, parte en negro
  titleSoft?: string; // título, parte en gris
  thanks?: string;
  left?: string;
  right?: string;
}

export interface BankData {
  bankName: string;
  holder: string;
  account: string;
  clabe: string;
  card: string;
  showCard: boolean;
}

export interface StudioData {
  studioName: string;
  brandMark: string;
  city: string;
  whatsapp: string; // solo dígitos, con lada: 524428401937
  phoneLabel: string;
  emails: string[];
  instagram: string[];
  portfolioUrl: string;
  yearsOfPractice: number;
  // Cuenta principal (la que se usa con IVA / con factura)
  bank: BankData;
  // Segunda cuenta opcional para pagos sin IVA (sin factura). Vacía = se usa siempre la principal.
  bankAlt: BankData;
  // Tabulador base que Claude usa para sugerir alcance y precio
  pricing: string;
  works: StudioWork[];
}

export const MAX_WORK_IMAGES = 3;

// Trabajo del portafolio que se muestra en "Trabajos relacionados"
export interface StudioWork {
  id: string;
  name: string;
  city: string;
  year: string;
  tone: string; // color de fondo mientras no haya foto
  kind?: string; // "Identidad de marca", "Empaque"…
  // Renders o fotos del proyecto (Vercel Blob), hasta MAX_WORK_IMAGES; en la
  // propuesta se muestran en carrusel. `image` es la primera, como portada.
  images?: { url: string; path?: string }[];
  image?: string;
  imagePath?: string;
  link?: string; // página del proyecto en el portafolio
}

export const DEFAULT_STUDIO: StudioData = {
  studioName: "Yorked Studio by Wonder Boy Design®",
  brandMark: "Wonder Boy",
  city: "Santiago de Querétaro",
  whatsapp: "524428401937",
  phoneLabel: "+52 (442) 840 1937",
  emails: ["hello@wonderboy.mx", "work@wonderboy.mx"],
  instagram: ["@wonderboydesign", "@yorkedstudio"],
  portfolioUrl: "https://wonderboy.mx/#design",
  yearsOfPractice: 10,
  bank: { bankName: "BBVA", holder: "", account: "", clabe: "", card: "", showCard: false },
  bankAlt: { bankName: "", holder: "", account: "", clabe: "", card: "", showCard: false },
  pricing: `Paquetes (MXN, sin IVA):
- Opción A — Logotipo Esencial (Fase 01 + 02, 3–4 semanas): $23,000. Investigación y briefing, logotipo y versiones, paleta y tipografía, mini guía de 4 páginas, archivos vectoriales. 1 ruta visual · 2 rondas de ajuste.
- Opción B — Identidad de Marca (Fase 01 + 02 + 03 + 04, 5–7 semanas): $25,000 a $36,000 según aplicaciones. Todo lo de A + gramática visual, aplicaciones principales (empaque o vasos, tarjeta, firma), social media kit en Canva, brandbook y brand portal. 2 rutas visuales · 2 rondas.
- Opción C — Sistema Completo (Fase 01–04 ampliado, 7–9 semanas): $62,000. Todo lo de B + empaque para 3 SKU, menú, señalética y rótulo, plantilla web en Figma, plantilla de presentación, brand portal activo. 3 rutas · 3 rondas.
Extras: SKU adicional $5,000 · Ilustración custom para etiqueta $7,000 · Naming y verificación $14,000 · Registro ante IMPI $6,000 + derechos · Ronda de refinamiento extra $2,500.
Pagos: 50% anticipo, 25% al presentar la identidad, 25% contraentrega. Vigencia 15 días; 5% de descuento si confirma en los primeros 7 días.`,
  works: [
    { id: "312-cafe-barra", name: "312 Café/Barra", city: "Tamaulipas", year: "2025", tone: "#dfe5cf" },
    { id: "koffein", name: "Koffein", city: "Querétaro", year: "2022", tone: "#2b2d2a" },
    { id: "casa-carmin", name: "Casa Carmín", city: "Querétaro", year: "2025", tone: "#e6ddd0" },
    { id: "punta-sirena", name: "Punta Sirena", city: "Acapulco, Gro.", year: "2023", tone: "#cbd6b3" },
    { id: "machete", name: "Machete", city: "Guatemala", year: "2025", tone: "#e8e5dd" },
  ],
};

export const DEFAULT_PHASES: QuotePhase[] = [
  {
    number: "01",
    name: "Investigación y estrategia",
    subtitle: "Brand Intelligence",
    description:
      "La base intelectual del proyecto. Antes de diseñar entendemos el contexto completo del negocio, su operación y su cliente objetivo, para asegurar que la marca sea un activo rentable y relevante.",
    items: [
      "Análisis del entorno: categoría y competencia",
      "Identificación de oportunidades estratégicas",
      "Definición de propósito, valores y posicionamiento",
      "Alineación de camino visual, briefing y moodboards",
    ],
    duration: "1 semana",
  },
  {
    number: "02",
    name: "Diseño de tu identidad",
    subtitle: "Core Identity System",
    description:
      "Aquí se construye el lenguaje visual maestro: un sistema coherente, técnico y escalable, que permite que la marca sea reconocible incluso sin mostrar el logo.",
    items: [
      "Diseño del logotipo desde cero bajo principios de proporción y equilibrio",
      "Versiones, reducciones y usos permitidos",
      "Sistema tipográfico y cromático",
      "Gramática visual: patrones, texturas, elementos gráficos",
      "Lineamientos base para uso digital y físico",
    ],
    duration: "2 semanas",
  },
  {
    number: "03",
    name: "Aplicaciones de la marca",
    subtitle: "Experience & Brand Assets",
    description:
      "El sistema visual cobra vida. Traducimos la identidad maestra en herramientas de comunicación reales, asegurando que cada punto de contacto transmita la misma coherencia.",
    items: ["Aplicaciones principales de la marca", "Social media kit: plantillas editables en Canva"],
    duration: "2 – 3 semanas",
  },
  {
    number: "04",
    name: "Entrega final y manual",
    subtitle: "Governance & Handover",
    description:
      "No entregamos archivos sueltos. Entregamos una herramienta de gestión de marca que garantiza que la identidad pueda ser utilizada, replicada y cuidada por cualquier equipo o proveedor.",
    items: [
      "Brand portal con archivos finales entregables",
      "Lineamientos técnicos de implementación",
      "Brandbook / manual de identidad operativo",
      "Archivos editables y listos para imprenta",
    ],
    duration: "1 semana",
  },
];

export const DEFAULT_NOTES: QuoteNote[] = [
  {
    title: "Propiedad intelectual",
    body: "Una vez liquidado el 100% de la inversión, los derechos de uso de la identidad se transfieren íntegramente al cliente. Wonder Boy Design® se reserva el derecho de exhibir el proyecto en portafolios y plataformas de diseño.",
  },
  {
    title: "Vigencia",
    body: "Esta propuesta tiene una validez de {validDays} días naturales a partir de su emisión. Confirmando dentro de los primeros {earlyDays} días aplica un {earlyDiscount}% de descuento sobre el total.",
  },
  {
    title: "Pagos",
    body: "{advancePercent}% de anticipo para iniciar y {balancePercent}% contraentrega. Los costos no incluyen IVA; en caso de factura se suma el 16% correspondiente.",
  },
  {
    title: "Anticipo",
    body: "El pago inicial no es reembolsable, ya que asegura el espacio en la agenda estratégica del estudio y cubre la fase de investigación y estrategia.",
  },
  {
    title: "Rondas de ajuste",
    body: "Una ronda es un solo envío con todos los comentarios de tu equipo sobre una entrega. El número de rondas incluidas está en la inversión; cada ronda extra cuesta $2,500 MXN. Un cambio de dirección ya aprobada se cotiza aparte.",
  },
  {
    title: "Insumos externos",
    body: "No se incluyen costos de producción física (imprenta, rotulación), licencias tipográficas de terceros, fotografía, video ni hosting. Cualquier gestión de proveedores externos se cotiza como consultoría adicional.",
  },
  {
    title: "Pausas y comunicación",
    body: "Cualquier falta de comunicación o materiales por parte del cliente que exceda los 30 días naturales causará la suspensión del proyecto y requerirá una actualización de costos para su reactivación.",
  },
  {
    title: "Archivos finales",
    body: "La entrega de archivos editables y de producción se realiza contra la liquidación total del proyecto.",
  },
  {
    title: "Alcance",
    body: "Cualquier pieza o aplicación fuera de lo listado en la inversión se cotiza por separado antes de iniciarse.",
  },
];

export const DEFAULT_EXTRAS: QuoteExtra[] = [
  { name: "Diseño de empaque por presentación (SKU) adicional", price: "$5,000 MXN" },
  { name: "Ilustración custom para etiqueta", price: "$7,000 MXN" },
  { name: "Naming y verificación de disponibilidad", price: "$14,000 MXN" },
  { name: "Gestión de registro de marca ante IMPI", price: "$6,000 MXN + derechos" },
  { name: "Ronda de refinamiento extra", price: "$2,500 MXN" },
];

export const DEFAULT_NEEDS = [
  "Una persona que apruebe y junte los comentarios de tu equipo",
  "Información de tu negocio: productos, clientes y competencia",
  "Lo que ya tengas: logo actual, fotos y textos",
  "Tu respuesta a cada entrega en máximo 5 días hábiles, para cuidar la fecha final",
];

export const DEFAULT_VISION_POINTS = [
  "Alinea visión, operación y comunicación",
  "Justifica el precio ante su cliente",
  "Se mantiene consistente sin volverse rígida",
  "Incrementa su valor con el tiempo",
];

// Divide "Matcha Bar" en dos líneas para el título grande: "Matcha" / "Bar."
export function splitBrand(name: string): [string, string] {
  const words = name.trim().split(/\s+/);
  if (words.length === 1) return [words[0], "."];
  const half = Math.ceil(words.length / 2);
  return [words.slice(0, half).join(" "), `${words.slice(half).join(" ")}.`];
}

export function defaultContent(brandName: string, category?: string | null): QuoteContent {
  const [l1, l2] = splitBrand(brandName || "Nueva marca");
  return {
    brandName: brandName || "Nueva marca",
    brandLine1: l1,
    brandLine2: l2,
    accent: "#6f8f3f",
    dark: "#3d4c22",
    service: "Brand System",
    summary: `Diseño de identidad y sistema de marca para ${brandName || "tu marca"}.`,
    category: category?.trim() || "su categoría",
    touchpoints: "en punto de venta, en empaque y en digital",
    issuedAt: new Date().toISOString(),
    validDays: 15,
    earlyDays: 7,
    earlyDiscount: 5,
    advancePercent: 50,
    secondPercent: 25,
    weeks: "6–7",
    phases: DEFAULT_PHASES.map((p) => ({ ...p, items: [...p.items] })),
    options: [
      {
        key: "A",
        name: "Identidad de Marca",
        phases: "Fase 01 + 02 + 03 + 04",
        price: 25000,
        duration: "6–7 semanas",
        features: [
          "Investigación y briefing estratégico",
          "Logotipo principal, versiones y reducciones",
          "Paleta cromática y sistema tipográfico",
          "Gramática visual: patrones y texturas",
          "Aplicaciones principales",
          "Social media kit editable en Canva",
          "Brandbook y brand portal de entrega",
          "2 rutas visuales · 2 rondas de ajuste",
        ],
        note: "",
        recommended: true,
      },
    ],
    extras: [],
    notes: DEFAULT_NOTES.map((n) => ({ ...n })),
    visionPoints: [...DEFAULT_VISION_POINTS],
    needs: [...DEFAULT_NEEDS],
  };
}

const clampPct = (v: unknown) => Math.min(100, Math.max(0, Number(v) || 0));

// Hasta cuándo aplica el descuento por confirmar pronto
export function earlyDeadline(c: Pick<QuoteContent, "issuedAt" | "earlyDays">) {
  return new Date(new Date(c.issuedAt).getTime() + (Number(c.earlyDays) || 0) * 86400000);
}

// % de descuento que le toca a quien aprueba en ese momento (0 si ya pasó el plazo)
export function earlyDiscountAt(c: Pick<QuoteContent, "issuedAt" | "earlyDays" | "earlyDiscount">, at: Date) {
  return at.getTime() < earlyDeadline(c).getTime() ? clampPct(c.earlyDiscount) : 0;
}

// Precio con descuento, en pesos enteros
export function discounted(price: number, percent: number | undefined) {
  const pct = clampPct(percent);
  return pct > 0 ? Math.round(price * (1 - pct / 100)) : price;
}

export const DEFAULT_SECOND_WHEN = "al presentar la identidad";

type PaymentTerms = Pick<QuoteContent, "advancePercent" | "secondPercent" | "secondWhen">;

// Cómo se reparte el total: anticipo, segundo pago (opcional) y contraentrega.
// Siempre suma 100: el segundo pago nunca pasa de lo que deja el anticipo.
export function paymentSplit(c: PaymentTerms) {
  const pct = (v: unknown, max: number) => Math.min(max, Math.max(0, Number(v) || 0));
  const advance = pct(c.advancePercent ?? 50, 100);
  const second = pct(c.secondPercent, 100 - advance);
  // Sin colas de decimales: 100 - 33.3 - 33.3 = 33.4
  const balance = Math.round((100 - advance - second) * 100) / 100;
  return { advance, second, balance, when: c.secondWhen?.trim() || DEFAULT_SECOND_WHEN };
}

// "40% de anticipo para iniciar, 30% al presentar la identidad y 30% contraentrega"
export function paymentTermsText(c: PaymentTerms) {
  const { advance, second, balance, when } = paymentSplit(c);
  if (second <= 0) return `${advance}% de anticipo para iniciar y ${balance}% contraentrega`;
  if (balance <= 0) return `${advance}% de anticipo para iniciar y ${second}% ${when}`;
  return `${advance}% de anticipo para iniciar, ${second}% ${when} y ${balance}% contraentrega`;
}

// Frase de la nota "Pagos" de la plantilla; con tres pagos se escribe completa
const TERMS_TEMPLATE = "{advancePercent}% de anticipo para iniciar y {balancePercent}% contraentrega";

// Sustituye {validDays}, {advancePercent}… en los textos de notas
// Textos de la sección "Hola" cuando la cotización no trae los suyos
export function defaultHello(c: Pick<QuoteContent, "brandName" | "touchpoints">, studioName: string) {
  return {
    title: "Una marca pensada como sistema,",
    titleSoft: "no como logotipo.",
    thanks: `Gracias por el interés en trabajar con ${studioName}.`,
    left: `Esta propuesta presenta nuestro enfoque para el desarrollo de la identidad de ${c.brandName}: un sistema de marca sólido, coherente y preparado para vivir ${c.touchpoints}.`,
    right:
      "Entendemos el branding no como un ejercicio estético, sino como la creación de infraestructura estratégica que permite a una marca crecer, mantenerse relevante y operar con claridad a largo plazo.",
  };
}

export function helloText(c: Pick<QuoteContent, "brandName" | "touchpoints" | "hello">, studioName: string) {
  const base = defaultHello(c, studioName);
  const h = c.hello ?? {};
  return {
    names: (h.names ?? "").trim().replace(/[.,\s]+$/, ""),
    title: h.title?.trim() || base.title,
    titleSoft: h.titleSoft?.trim() || base.titleSoft,
    thanks: h.thanks?.trim() || base.thanks,
    left: h.left?.trim() || base.left,
    right: h.right?.trim() || base.right,
  };
}

export function fillNote(text: string, c: QuoteContent) {
  const split = paymentSplit(c);
  return text
    .split(TERMS_TEMPLATE)
    .join(paymentTermsText(c))
    .replace(/\{validDays\}/g, String(c.validDays))
    .replace(/\{earlyDays\}/g, String(c.earlyDays))
    .replace(/\{earlyDiscount\}/g, String(c.earlyDiscount))
    .replace(/\{advancePercent\}/g, String(split.advance))
    .replace(/\{secondPercent\}/g, String(split.second))
    .replace(/\{balancePercent\}/g, String(split.balance));
}

// $25,000 · con centavos solo cuando los hay: $3.20
export function formatMoney(n: number) {
  const cents = Math.abs(n - Math.round(n)) > 0.004;
  const value = cents ? Math.round(n * 100) / 100 : Math.round(n);
  const digits = cents ? 2 : 0;
  return "$" + value.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function formatMonthYear(iso: string) {
  const s = new Date(iso).toLocaleDateString("es-MX", { month: "long", year: "numeric" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Liga del perfil de Instagram a partir de "@usuario", "usuario" o una URL
export function instagramUrl(handle: string) {
  const h = handle.trim();
  if (/^https?:\/\//i.test(h)) return h;
  return `https://www.instagram.com/${h.replace(/^@/, "").replace(/^\/+|\/+$/g, "")}/`;
}

export function whatsappLink(phone: string, text: string) {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Los trabajos que van en una propuesta: los elegidos para ella, en el orden
// del estudio, o todos si no se eligió ninguno (o ya no existe ninguno)
export function worksForQuote(works: StudioWork[], workIds?: string[]) {
  const picked = workIds?.length ? works.filter((w) => workIds.includes(w.id)) : [];
  return picked.length > 0 ? picked : works;
}

// ¿La segunda cuenta (sin IVA) ya tiene datos?
export function hasAltBank(studio: Pick<StudioData, "bankAlt">) {
  return !!(studio.bankAlt?.clabe?.trim() || studio.bankAlt?.account?.trim());
}

// Qué cuenta mostrar para un pago: "main" (con IVA), "alt" (sin IVA) o, sin elegir
// (null), según el IVA: con IVA la principal; sin IVA la segunda si ya está
// configurada y, si no, la principal.
export function bankFor(studio: Pick<StudioData, "bank" | "bankAlt">, choice: string | null | undefined, withIva: boolean): BankData {
  const alt = hasAltBank(studio);
  if (choice === "main") return studio.bank;
  if (choice === "alt") return alt ? studio.bankAlt : studio.bank;
  return withIva || !alt ? studio.bank : studio.bankAlt;
}

// Filas de datos de transferencia para mostrar y copiar
export function bankRows(b: BankData): [string, string][] {
  return ([
    ["Banco", b.bankName],
    ["Titular", b.holder],
    ["Cuenta", b.account],
    ["CLABE", b.clabe],
    ...(b.showCard && b.card ? [["Tarjeta", b.card]] : []),
  ] as [string, string][]).filter(([, v]) => v);
}
