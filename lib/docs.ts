import { INFO_PAGES } from "./sitePages.info";
import { DOC_ROUTES, SITE, type DocKey } from "./tools";
import type { Locale } from "./i18n";
import { routeFor } from "./locale";

export type DocBlock = string | (string | unknown[])[];
export interface DocData {
  nav?: string;
  title: string;
  lead: string;
  updated?: boolean;
  secs: [string, DocBlock[]][];
}
export type InfoKey = "about" | "contact" | "source" | "privacy" | "cookies" | "terms" | "legal";

export const DOC_NAV: [DocKey, string][] = [
  ["about", "Quiénes somos"], ["faq", "Preguntas frecuentes"], ["why-free", "Por qué es gratis"], ["contact", "Contacto"], ["source", "Código fuente"],
  ["privacy", "Privacidad"], ["cookies", "Cookies y anuncios"], ["terms", "Términos de uso"], ["legal", "Aviso legal"],
];

const DOC_NAV_EN: [DocKey, string][] = [
  ["about", "About"], ["faq", "FAQ"], ["why-free", "Why it’s free"], ["contact", "Contact"], ["source", "Source code"],
  ["privacy", "Privacy"], ["cookies", "Cookies and ads"], ["terms", "Terms of use"], ["legal", "Legal notice"],
];

export const docNav = (locale: Locale): [DocKey, string][] => locale === "en" ? DOC_NAV_EN : DOC_NAV;

export const UPDATED = "Última actualización: 28 de noviembre de 2026";
export const updatedLabel = (locale: Locale) => locale === "en" ? "Last updated: November 28, 2026" : UPDATED;

export const docTarget = (k: string, locale: Locale = "es"): string => {
  if (k === "prin") return routeFor("principles", locale);
  if (k === "all") return routeFor("tools", locale);
  if (k in DOC_ROUTES) return routeFor(k as DocKey, locale);
  return routeFor("home", locale);
};

const OWN: Record<"faq" | "why-free", DocData> = {
  faq: {
    title: "Preguntas frecuentes",
    lead: "Lo que más nos preguntan sobre FreeCrow y sus herramientas. Si tu duda no está aquí, escríbenos a help@freecrow.com.",
    secs: [
      ["General", [["faq", [
        ["¿De verdad es gratis?", "Sí. Sin pruebas, sin créditos, sin marca de agua y sin plan de pago. Los anuncios de la página pagan el alojamiento.", "Por qué es gratis", "why-free"],
        ["¿Tengo que registrarme?", "No. Ninguna herramienta pide cuenta, correo ni contraseña."],
        ["¿Quién está detrás de FreeCrow?", "Un proyecto independiente de una sola persona, Hugo Senger, que lo desarrolla y lo mantiene desde Paracuellos de Jarama (Madrid).", "Quiénes somos", "about"],
      ]]]],
      ["Privacidad y archivos", [["faq", [
        ["¿Se suben mis archivos?", "No. El archivo se lee y se procesa dentro de la pestaña del navegador. Puedes comprobarlo en la pestaña de red de tu navegador: ninguna petición lleva tu archivo."],
        ["¿Qué se guarda en mi navegador?", "El idioma, el modo claro u oscuro, las herramientas que has usado hace poco y, si usas el Transcriptor, el modelo de voz en caché. Todo se queda en tu equipo y puedes borrarlo desde los ajustes del navegador.", "Cookies y anuncios", "cookies"],
        ["¿El código es abierto?", "El código técnico de cada herramienta sí, para que cualquiera pueda comprobar que nada sale del equipo. La interfaz y la marca no. El modelo de voz, Whisper, lo publica OpenAI con licencia MIT.", "Código fuente", "source"],
      ]]]],
      ["Herramientas", [["faq", [
        ["¿Qué idiomas admite el Transcriptor?", "Whisper admite 99 idiomas y detecta automáticamente el que se habla. También puedes elegirlo tú."],
        ["¿En qué formatos puedo descargar el resultado?", "El Transcriptor exporta TXT, SRT, VTT, JSON, CSV y DOCX. Subtítulos usa el mismo motor y exporta SRT y VTT."],
        ["¿Por qué la primera vez tarda más?", "El navegador descarga el modelo de voz una sola vez (de 40 a 480 MB según la calidad) y lo guarda en caché."],
        ["¿Hay límite de duración o de tamaño?", "No ponemos ningún límite. El único límite real es la memoria de tu equipo: con vídeos muy grandes, el navegador puede quedarse corto."],
        ["¿Por qué mi vídeo comprimido no ocupa menos?", "Si el original ya estaba bien comprimido, volver a comprimirlo con la misma resolución no ahorra espacio. En ese caso el Compresor de vídeo te avisa: «El resultado no es más pequeño que el original; conserva el original». Si necesitas que ocupe menos, prueba con una resolución menor."],
        ["¿Funciona en el móvil?", "Sí, en móviles recientes. Para archivos largos, un ordenador es bastante más rápido."],
      ]]]],
      ["Problemas", [["faq", [
        ["Una herramienta ha fallado. ¿Qué hago?", "Prueba con un navegador actualizado y cierra otras pestañas. Si sigue fallando, escribe a bugs@freecrow.com y dinos qué herramienta, qué navegador y qué formato de archivo usaste, junto con el código del error si aparece. No adjuntes archivos con datos personales."],
        ["¿Cómo ejerzo mis derechos de privacidad?", "Escribe a privacy@freecrow.com. Respondemos en un máximo de 30 días, como marca el RGPD.", "Política de privacidad", "privacy"],
        ["¿A quién escribo por temas legales o de derechos de autor?", "A legal@freecrow.com.", "Aviso legal", "legal"],
      ]]]],
      ["¿No encuentras la respuesta?", [
        ["kv", [["Ayuda general", "help@freecrow.com"], ["Privacidad", "privacy@freecrow.com"], ["Legal", "legal@freecrow.com"], ["Errores", "bugs@freecrow.com"]]],
        "Respondemos en unos días laborables. Todos los buzones los atiende directamente el titular.",
      ]],
    ],
  },
  "why-free": {
    title: "Por qué es gratis",
    lead: "FreeCrow no tiene plan de pago, ni pruebas que caducan, ni marca de agua. No es un gancho para cobrarte más adelante: el proyecto está pensado para costar poco y pagarse con los anuncios de la página.",
    secs: [
      ["La respuesta corta", ["Tu equipo hace el trabajo y los anuncios pagan el resto. Como los archivos se procesan en tu navegador, no necesitamos servidores que transcriban, conviertan o compriman por ti, que es lo que encarece este tipo de servicios."]],
      ["Tu equipo hace el trabajo", ["Cuando usas una herramienta, el cálculo lo hace la CPU o la GPU de tu dispositivo, con Whisper y FFmpeg funcionando en WebAssembly. Procesar un archivo, dure un minuto o dos horas, no nos cuesta nada.", "Por eso no hay límites de duración ni colas de espera: no hay ningún servidor que se sature."]],
      ["Lo que sí cuesta", [["ul", ["El alojamiento de la web y el ancho de banda de las páginas.", "El dominio y el correo.", "El tiempo de desarrollo y mantenimiento, de una sola persona."]]]],
      ["Cómo se paga", ["Con los anuncios de Google AdSense que ves en la página. Cubren el alojamiento y el ancho de banda.", "Los anuncios se cargan en marcos aislados y nunca reciben tus archivos ni los resultados. Los personalizados solo aparecen si los aceptas.", ["link", "Cookies y anuncios", "cookies"]]],
      ["Lo que no hacemos", [["ul", ["No vendemos datos.", "No hay plan de pago ni funciones reservadas para quien pague.", "No ponemos marca de agua en los resultados.", "No pedimos cuenta ni correo.", "No recibimos tus archivos: nunca llegan a nuestros servidores."]]]],
      ["Cómo puedes ayudar", [["ul", ["Cuéntaselo a alguien a quien le pueda servir.", "Si algo falla, avísanos en bugs@freecrow.com.", "Para ideas o cualquier otra duda, escribe a help@freecrow.com."]], ["link", "Leer nuestros principios", "prin"]]],
    ],
  },
};

const OWN_EN: Record<"faq" | "why-free", DocData> = {
  faq: {
    title: "Frequently asked questions",
    lead: "The questions people ask most about FreeCrow and its tools. If yours is not here, email help@freecrow.com.",
    secs: [
      ["General", [["faq", [
        ["Is it really free?", "Yes. No trials, credits, watermarks or paid plan. Ads on the page cover the hosting costs.", "Why it’s free", "why-free"],
        ["Do I need to sign up?", "No. No tool asks for an account, email address or password."],
        ["Who is behind FreeCrow?", "FreeCrow is an independent one-person project built and maintained by Hugo Senger in Paracuellos de Jarama, Madrid.", "About", "about"],
      ]]]],
      ["Privacy and files", [["faq", [
        ["Are my files uploaded?", "No. Your file is read and processed inside the browser tab. You can verify this in your browser’s Network panel: no request contains your file."],
        ["What is stored in my browser?", "Your language, light or dark theme, recently used tools and, for the Transcriber, the cached speech model. It all stays on your device and you can remove it in your browser settings.", "Cookies and ads", "cookies"],
        ["Is the code open source?", "The technical code for each tool is, so anyone can verify that files stay on the device. The interface and brand are not. OpenAI publishes the Whisper speech model under the MIT license.", "Source code", "source"],
      ]]]],
      ["Tools", [["faq", [
        ["Which languages does the Transcriber support?", "Whisper supports 99 languages and detects the spoken language automatically. You can also choose it yourself."],
        ["Which formats can I download?", "The Transcriber exports TXT, SRT, VTT, JSON, CSV and DOCX. Subtitles uses the same engine and exports SRT and VTT."],
        ["Why is the first run slower?", "Your browser downloads the speech model once (40 to 480 MB, depending on quality) and caches it."],
        ["Is there a length or file-size limit?", "We set no limit. The only practical limit is your device’s memory: very large videos can be too much for a browser."],
        ["Why is my compressed video not smaller?", "If the original was already compressed well, encoding it again at the same resolution may save no space. The Video compressor will tell you to keep the original. Try a lower resolution if you need a smaller file."],
        ["Does it work on phones?", "Yes, on recent phones. A computer is much faster for long files."],
      ]]]],
      ["Troubleshooting", [["faq", [
        ["A tool failed. What should I do?", "Try an up-to-date browser and close other tabs. If it still fails, email bugs@freecrow.com with the tool, browser, file format and any error code shown. Do not attach files containing personal data."],
        ["How do I exercise my privacy rights?", "Email privacy@freecrow.com. We reply within 30 days, as required by the GDPR.", "Privacy policy", "privacy"],
        ["Who handles legal or copyright matters?", "Email legal@freecrow.com.", "Legal notice", "legal"],
      ]]]],
      ["Still need an answer?", [
        ["kv", [["General help", "help@freecrow.com"], ["Privacy", "privacy@freecrow.com"], ["Legal", "legal@freecrow.com"], ["Bugs", "bugs@freecrow.com"]]],
        "We reply within a few working days. Every inbox is read directly by the owner.",
      ]],
    ],
  },
  "why-free": {
    title: "Why it’s free",
    lead: "FreeCrow has no paid plan, expiring trial or watermark. It is not a teaser for a future charge: the project is designed to cost little and be funded by ads on the page.",
    secs: [
      ["The short answer", ["Your device does the work, and ads pay for the rest. Because files are processed in your browser, we do not need expensive servers to transcribe, convert or compress them for you."]],
      ["Your device does the work", ["When you use a tool, your device’s CPU or GPU performs the calculation, with Whisper and FFmpeg running through WebAssembly. Whether a file lasts one minute or two hours, processing it costs us nothing.", "That is why there are no length limits or queues: there is no processing server to overload."]],
      ["What still costs money", [["ul", ["Website hosting and page bandwidth.", "The domain and email.", "Development and maintenance time, handled by one person."]]]],
      ["How it is funded", ["Google AdSense ads on the page cover hosting and bandwidth.", "Ads load in isolated frames and never receive your files or results. Personalised ads appear only if you accept them.", ["link", "Cookies and ads", "cookies"]]],
      ["What we do not do", [["ul", ["We do not sell data.", "There is no paid plan or subscriber-only feature.", "We do not watermark results.", "We do not ask for an account or email address.", "We never receive your files: they do not reach our servers."]]]],
      ["How you can help", [["ul", ["Tell someone who might find FreeCrow useful.", "If something breaks, email bugs@freecrow.com.", "For ideas or anything else, email help@freecrow.com."]], ["link", "Read our principles", "prin"]]],
    ],
  },
};

export const getDoc = (k: DocKey, locale: Locale = "es"): DocData =>
  k === "faq" || k === "why-free" ? (locale === "en" ? OWN_EN[k] : OWN[k]) : INFO_PAGES[k][locale];

export function visibleFaqItems(locale: Locale = "es"): [string, string][] {
  return (locale === "en" ? OWN_EN : OWN).faq.secs.flatMap(([, blocks]) =>
    blocks.flatMap((block) => {
      if (!Array.isArray(block) || block[0] !== "faq" || !Array.isArray(block[1])) return [];
      return block[1].flatMap((row) =>
        Array.isArray(row) && typeof row[0] === "string" && typeof row[1] === "string"
          ? [[row[0], row[1]] as [string, string]]
          : [],
      );
    }),
  );
}

export type Seg = { t: string; kind: "tx" | "mail" | "link" | "dz" | "ph"; href?: string };

export function segs(str: string): Seg[] {
  return String(str)
    .split(/(<[^>|]+\|[^>]+>|\{[^}]+\}|\[[^\]]+\]|[a-z]+@freecrow\.com)/)
    .filter(Boolean)
    .map((x): Seg => {
      if (/^<[^>|]+\|[^>]+>$/.test(x)) {
        const [href, t] = x.slice(1, -1).split("|");
        return { t, href, kind: "link" };
      }
      if (/^\{[^}]+\}$/.test(x)) return { t: x.slice(1, -1), kind: "dz" };
      if (/^\[[^\]]+\]$/.test(x)) return { t: x.slice(1, -1), kind: "ph" };
      if (/^[a-z]+@freecrow\.com$/.test(x)) return { t: x, href: `mailto:${x}`, kind: "mail" };
      return { t: x, kind: "tx" };
    });
}
