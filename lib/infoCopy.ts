import type { Locale } from "./i18n";

export interface InfoSection {
  h: string;
  p: string[];
}
export interface InfoDoc {
  title: string;
  lead: string;
  sections: InfoSection[];
}

export const INFO_SLUGS = ["principles", "faq", "why-free", "source-code", "about", "privacy", "cookies", "terms", "legal", "contact"] as const;
export type InfoSlug = (typeof INFO_SLUGS)[number];

const MAIL = "hello@freecrow.com";

const en: Record<InfoSlug, InfoDoc> = {
  principles: {
    title: "Principles",
    lead: "Six rules we follow, and how you can check them yourself.",
    sections: [
      { h: "1. Your files stay on your device", p: ["Transcription, conversion and compression run in your browser. Nothing is uploaded to a server."] },
      { h: "2. No sign-up, no limits", p: ["No accounts, no length caps, no watermarks."] },
      { h: "3. Free because of ads", p: ["Ads pay for hosting. Personalised ads only appear if you accept them, and they never use your files."] },
      { h: "4. Open code", p: ["The technical code is open source under AGPL-3.0, so anyone can audit it."] },
      { h: "5. No tracking of what you process", p: ["We do not log file names, contents or results."] },
      { h: "6. Honest about limits", p: ["Whisper can make mistakes. Review important transcripts before using them."] },
      { h: "How to verify nothing leaves your device", p: ["Open your browser's developer tools, go to the Network tab and process a file: you will see no upload requests. You can also disconnect from the internet after the first load of the speech model and the tool keeps working."] },
    ],
  },
  faq: {
    title: "Frequently asked questions",
    lead: "Short answers to the most common questions.",
    sections: [
      { h: "Is it really free?", p: ["Yes. No sign-up and no limits. Ads cover the costs."] },
      { h: "Are my files uploaded?", p: ["No. Everything runs in your browser."] },
      { h: "Is the code open source?", p: ["The technical code is, under AGPL-3.0. The design, brand and crow illustrations are all rights reserved."] },
      { h: "Which languages does it support?", p: ["Whisper supports around 100 languages and detects the language automatically."] },
      { h: "Is there a length limit?", p: ["No fixed limit. Very long files need more memory and time on your device."] },
      { h: "Why is the first run slower?", p: ["The first time, your browser downloads the speech model (about 150 MB) and caches it. Next times it starts fast."] },
      { h: "Does it work on phones?", p: ["Yes on recent phones, though long files are faster on a computer."] },
    ],
  },
  "why-free": {
    title: "Why it's free",
    lead: "Because your device does the work.",
    sections: [
      { h: "No servers processing your files", p: ["Since processing happens on your device, our costs are tiny: static hosting and a domain."] },
      { h: "Ads cover the rest", p: ["We show ads, and personalised ones only with your consent. You can change your choice at any time in cookie settings."] },
    ],
  },
  "source-code": {
    title: "Source code",
    lead: "The technical code is open source.",
    sections: [
      { h: "Repository", p: ["github.com/freecrow-project/freecrow-tools"] },
      { h: "License", p: ["AGPL-3.0 applies only to the technical code. The design, brand and crow illustrations are all rights reserved and are not covered by that license."] },
      { h: "Free software we use", p: ["Whisper (MIT), transformers.js (Apache-2.0), ffmpeg.wasm (LGPL/GPL) and Next.js (MIT)."] },
      { h: "Report a bug", p: [`Write to bugs@freecrow.com with the browser, the tool and the steps to reproduce it. Do not attach private files.`] },
    ],
  },
  about: {
    title: "About FreeCrow",
    lead: "Free web tools that run on your device.",
    sections: [
      { h: "Who we are", p: ["FreeCrow is an independent project by Hugo Senger. We build simple tools that respect your privacy: no accounts, no uploads, no surprises."] },
      { h: "Why", p: ["Many online converters upload your files to a server. We think that for most tasks it is unnecessary."] },
    ],
  },
  privacy: {
    title: "Privacy policy",
    lead: "Short version: your files never leave your device.",
    sections: [
      { h: "Controller", p: [`Hugo Senger. Contact: privacy@freecrow.com.`] },
      { h: "Your files", p: ["Files you process are handled only in your browser. We do not receive, store or access them."] },
      { h: "Data we process", p: ["Standard server logs (IP address, date, page) kept briefly for security and operation. If you accept advertising cookies, our ad partners process data as described in the cookie policy. If you email us, we use your message only to reply."] },
      { h: "Legal bases", p: ["Legitimate interest (security and operation), consent (advertising cookies) and contract or pre-contract steps when you write to us."] },
      { h: "Transfers", p: ["Some providers are in the United States. Transfers rely on the EU-US Data Privacy Framework or standard contractual clauses, under GDPR."] },
      { h: "Your rights", p: ["Access, rectification, erasure, restriction, portability and objection, and withdrawing consent at any time. Write to privacy@freecrow.com. You can also complain to the Spanish Data Protection Agency (aepd.es) or your local authority."] },
    ],
  },
  cookies: {
    title: "Cookies and ads",
    lead: "You decide whether we show personalised ads.",
    sections: [
      { h: "Strictly necessary", p: ["We store your language and your consent choice in your browser. They do not track you."] },
      { h: "Advertising", p: ["We use Google AdSense. With your consent, ads are personalised using cookies and similar identifiers. Without it, only non-personalised ads are shown."] },
      { h: "Change your choice", p: ["Use \"Cookie settings\" in the footer at any time. You can also delete cookies from your browser."] },
    ],
  },
  terms: {
    title: "Terms of use",
    lead: "Plain rules for using FreeCrow.",
    sections: [
      { h: "Use of the tools", p: ["You may use the tools for personal or professional purposes, as long as you have the right to process the files you use."] },
      { h: "No warranty", p: ["The tools are provided as they are. Results, such as transcripts, may contain errors. Check them before relying on them."] },
      { h: "Liability", p: ["To the extent permitted by law, we are not liable for losses derived from using the tools. This does not limit rights that law gives to consumers."] },
      { h: "Intellectual property", p: ["Your files and results are yours. The technical code is under AGPL-3.0; the design, brand and illustrations are all rights reserved."] },
      { h: "Law", p: ["Spanish law applies, without prejudice to the mandatory rights of consumers in their country."] },
    ],
  },
  legal: {
    title: "Legal notice",
    lead: "Information required by Spanish law (LSSI-CE).",
    sections: [
      { h: "Owner", p: ["Hugo Senger. Website: freecrow.com."] },
      { h: "Contact", p: [`${MAIL} · legal@freecrow.com. The postal address is provided on request to legal@freecrow.com.`] },
      { h: "Abuse", p: ["To report abuse, write to abuse@freecrow.com."] },
    ],
  },
  contact: {
    title: "Contact",
    lead: "Write to the address that fits your message.",
    sections: [
      { h: "General", p: [MAIL] },
      { h: "Privacy and data rights", p: ["privacy@freecrow.com"] },
      { h: "Legal", p: ["legal@freecrow.com"] },
      { h: "Report abuse", p: ["abuse@freecrow.com"] },
      { h: "Security and bugs", p: ["security@freecrow.com · bugs@freecrow.com"] },
    ],
  },
};

const es: Record<InfoSlug, InfoDoc> = {
  principles: {
    title: "Principios",
    lead: "Seis reglas que cumplimos y cómo puedes comprobarlas tú mismo.",
    sections: [
      { h: "1. Tus archivos se quedan en tu dispositivo", p: ["La transcripción, la conversión y la compresión se ejecutan en tu navegador. No se sube nada a ningún servidor."] },
      { h: "2. Sin registro y sin límites", p: ["Sin cuentas, sin límite de duración y sin marcas de agua."] },
      { h: "3. Gratis gracias a los anuncios", p: ["Los anuncios pagan el alojamiento. Los anuncios personalizados solo aparecen si los aceptas y nunca usan tus archivos."] },
      { h: "4. Código abierto", p: ["El código técnico es de código abierto bajo AGPL-3.0, así que cualquiera puede auditarlo."] },
      { h: "5. No rastreamos lo que procesas", p: ["No registramos nombres, contenidos ni resultados de tus archivos."] },
      { h: "6. Honestos con los límites", p: ["Whisper puede equivocarse. Revisa las transcripciones importantes antes de usarlas."] },
      { h: "Cómo comprobar que nada sale de tu equipo", p: ["Abre las herramientas de desarrollo del navegador, ve a la pestaña Red y procesa un archivo: no verás ninguna petición de subida. También puedes desconectarte de internet tras la primera carga del modelo de voz y la herramienta sigue funcionando."] },
    ],
  },
  faq: {
    title: "Preguntas frecuentes",
    lead: "Respuestas cortas a las dudas más habituales.",
    sections: [
      { h: "¿Es gratis de verdad?", p: ["Sí. Sin registro y sin límites. Los anuncios cubren los costes."] },
      { h: "¿Se suben mis archivos?", p: ["No. Todo se ejecuta en tu navegador."] },
      { h: "¿El código es abierto?", p: ["El código técnico sí, bajo AGPL-3.0. El diseño, la marca y los cuervos tienen todos los derechos reservados."] },
      { h: "¿Qué idiomas soporta?", p: ["Whisper soporta unos 100 idiomas y detecta el idioma automáticamente."] },
      { h: "¿Hay límite de duración?", p: ["No hay un límite fijo. Los archivos muy largos necesitan más memoria y tiempo en tu dispositivo."] },
      { h: "¿Por qué la primera vez va más lento?", p: ["La primera vez el navegador descarga el modelo de voz (unos 150 MB) y lo guarda en caché. Las siguientes veces arranca rápido."] },
      { h: "¿Funciona en el móvil?", p: ["Sí en móviles recientes, aunque los archivos largos van más rápido en un ordenador."] },
    ],
  },
  "why-free": {
    title: "Por qué es gratis",
    lead: "Porque el trabajo lo hace tu dispositivo.",
    sections: [
      { h: "Ningún servidor procesa tus archivos", p: ["Como el procesamiento ocurre en tu dispositivo, nuestros costes son mínimos: alojamiento estático y un dominio."] },
      { h: "Los anuncios cubren el resto", p: ["Mostramos anuncios, y personalizados solo con tu consentimiento. Puedes cambiar tu decisión en cualquier momento en los ajustes de cookies."] },
    ],
  },
  "source-code": {
    title: "Código fuente",
    lead: "El código técnico es de código abierto.",
    sections: [
      { h: "Repositorio", p: ["github.com/freecrow-project/freecrow-tools"] },
      { h: "Licencia", p: ["La AGPL-3.0 se aplica solo al código técnico. El diseño, la marca y los cuervos tienen todos los derechos reservados y no están cubiertos por esa licencia."] },
      { h: "El software libre que usamos", p: ["Whisper (MIT), transformers.js (Apache-2.0), ffmpeg.wasm (LGPL/GPL) y Next.js (MIT)."] },
      { h: "Reportar un error", p: ["Escribe a bugs@freecrow.com con el navegador, la herramienta y los pasos para reproducirlo. No adjuntes archivos privados."] },
    ],
  },
  about: {
    title: "Quiénes somos",
    lead: "Herramientas web gratis que se ejecutan en tu dispositivo.",
    sections: [
      { h: "Quién está detrás", p: ["FreeCrow es un proyecto independiente de Hugo Senger. Hacemos herramientas sencillas que respetan tu privacidad: sin cuentas, sin subidas y sin sorpresas."] },
      { h: "Por qué", p: ["Muchos conversores online suben tus archivos a un servidor. Creemos que para la mayoría de tareas no hace falta."] },
    ],
  },
  privacy: {
    title: "Política de privacidad",
    lead: "En corto: tus archivos nunca salen de tu dispositivo.",
    sections: [
      { h: "Responsable", p: ["Hugo Senger. Contacto: privacy@freecrow.com."] },
      { h: "Tus archivos", p: ["Los archivos que procesas se tratan solo en tu navegador. No los recibimos, almacenamos ni accedemos a ellos."] },
      { h: "Datos que tratamos", p: ["Registros estándar del servidor (dirección IP, fecha, página) conservados brevemente por seguridad y funcionamiento. Si aceptas las cookies de publicidad, nuestros socios publicitarios tratan datos según la política de cookies. Si nos escribes, usamos tu mensaje solo para responderte."] },
      { h: "Bases jurídicas", p: ["Interés legítimo (seguridad y funcionamiento), consentimiento (cookies de publicidad) y medidas precontractuales o contractuales cuando nos escribes."] },
      { h: "Transferencias", p: ["Algunos proveedores están en Estados Unidos. Las transferencias se amparan en el Marco de Privacidad UE-EE. UU. o en cláusulas contractuales tipo, conforme al RGPD."] },
      { h: "Tus derechos", p: ["Acceso, rectificación, supresión, limitación, portabilidad y oposición, y retirar el consentimiento en cualquier momento. Escribe a privacy@freecrow.com. También puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es) o tu autoridad local."] },
    ],
  },
  cookies: {
    title: "Cookies y anuncios",
    lead: "Tú decides si mostramos anuncios personalizados.",
    sections: [
      { h: "Estrictamente necesarias", p: ["Guardamos tu idioma y tu decisión de consentimiento en tu navegador. No te rastrean."] },
      { h: "Publicidad", p: ["Usamos Google AdSense. Con tu consentimiento, los anuncios se personalizan mediante cookies e identificadores similares. Sin él, solo se muestran anuncios no personalizados."] },
      { h: "Cambiar tu decisión", p: ["Usa «Ajustes de cookies» en el pie de página cuando quieras. También puedes borrar las cookies desde tu navegador."] },
    ],
  },
  terms: {
    title: "Términos de uso",
    lead: "Reglas claras para usar FreeCrow.",
    sections: [
      { h: "Uso de las herramientas", p: ["Puedes usar las herramientas con fines personales o profesionales, siempre que tengas derecho a procesar los archivos que uses."] },
      { h: "Sin garantía", p: ["Las herramientas se ofrecen tal cual. Los resultados, como las transcripciones, pueden contener errores. Compruébalos antes de fiarte de ellos."] },
      { h: "Responsabilidad", p: ["En la medida que permite la ley, no respondemos de pérdidas derivadas del uso de las herramientas. Esto no limita los derechos que la ley otorga a los consumidores."] },
      { h: "Propiedad intelectual", p: ["Tus archivos y resultados son tuyos. El código técnico está bajo AGPL-3.0; el diseño, la marca y las ilustraciones tienen todos los derechos reservados."] },
      { h: "Ley aplicable", p: ["Se aplica la ley española, sin perjuicio de los derechos imperativos de los consumidores en su país."] },
    ],
  },
  legal: {
    title: "Aviso legal",
    lead: "Información exigida por la ley española (LSSI-CE).",
    sections: [
      { h: "Titular", p: ["Hugo Senger. Sitio web: freecrow.com."] },
      { h: "Contacto", p: [`${MAIL} · legal@freecrow.com. El domicilio postal se facilita a petición en legal@freecrow.com.`] },
      { h: "Abusos", p: ["Para denunciar un abuso, escribe a abuse@freecrow.com."] },
    ],
  },
  contact: {
    title: "Contacto",
    lead: "Escribe a la dirección que corresponda a tu mensaje.",
    sections: [
      { h: "General", p: [MAIL] },
      { h: "Privacidad y derechos sobre tus datos", p: ["privacy@freecrow.com"] },
      { h: "Legal", p: ["legal@freecrow.com"] },
      { h: "Denunciar un abuso", p: ["abuse@freecrow.com"] },
      { h: "Seguridad y errores", p: ["security@freecrow.com · bugs@freecrow.com"] },
    ],
  },
};

export const INFO_COPY: Record<Locale, Record<InfoSlug, InfoDoc>> = { en, es };
