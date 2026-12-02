"use client";

import { useEffect } from "react";
import { sx } from "@/lib/sx";
import type { Locale } from "@/lib/i18n";
import { routeFor } from "@/lib/locale";
import { MONO, PageFrame, mask, useChrome } from "./SiteChrome";

const PD = {
  heroTop: "72px", h1: "76px", lead: "21px", heroCols: "minmax(0,1fr) 200px",
  secGap: "104px", docCols: "200px minmax(0,1fr)", docGap: "48px", h2: "30px", h2Pos: "sticky", h3: "22px", body: "17px", itemGap: "34px", numCol: "40px",
};
const PT: typeof PD = { ...PD, h1: "64px" };
const PM: typeof PD = {
  heroTop: "36px", h1: "48px", lead: "18px", heroCols: "minmax(0,1fr)",
  secGap: "72px", docCols: "minmax(0,1fr)", docGap: "22px", h2: "28px", h2Pos: "static", h3: "19px", body: "16px", itemGap: "28px", numCol: "32px",
};

const RULES_ES: [string, string][] = [
  ["Tus archivos son tuyos", "Todo se procesa en tu equipo, dentro de la pestaña del navegador. Nunca recibimos tus archivos, así que no podemos perderlos, leerlos, venderlos ni entregarlos. No hay ningún servidor de subida esperando a activarse."],
  ["Enséñame el código", "Linus Torvalds lo dijo mejor: «Hablar es fácil. Enséñame el código». El código técnico de cada herramienta es público, así que cualquier afirmación de esta página se puede comprobar en el código que procesa tus archivos."],
  ["Sin letra pequeña", "Gratis es gratis. Sin pruebas que caducan, sin funciones reservadas a un plan de pago, sin cuenta y sin marca de agua. Los anuncios pagan el alojamiento, y ese es todo el modelo de negocio."],
  ["Hacer una cosa y hacerla bien", "Cada herramienta hace un trabajo, lo hace bien y no estorba. Formatos estándar de entrada y de salida, para que nunca dependas de nosotros."],
  ["Hecho a la vista", "Construimos sobre software libre: Whisper para la voz, FFmpeg para el vídeo y el audio, WebAssembly para ejecutarlos en el navegador. Publicamos el código técnico de cada herramienta con licencia abierta. Los fallos y las ideas se envían a bugs@freecrow.com."],
  ["Honestos con los límites", "Whisper se equivoca con el ruido de fondo y con voces que se solapan. Los móviles antiguos van lentos y los archivos largos llevan su tiempo. Preferimos decírtelo antes que venderte humo."],
];
const RULES_EN: [string, string][] = [
  ["Your files are yours", "Everything is processed on your device, inside the browser tab. We never receive your files, so we cannot lose, read, sell or hand them over. There is no upload server waiting in the wings."],
  ["Show me the code", "Linus Torvalds put it best: “Talk is cheap. Show me the code.” Each tool’s technical code is public, so you can verify every claim on this page in the code that processes your files."],
  ["No fine print", "Free means free. No expiring trials, paid-only features, account or watermark. Ads cover the hosting, and that is the whole business model."],
  ["Do one thing well", "Each tool has one job, does it well and stays out of the way. It uses standard input and output formats, so you never depend on us."],
  ["Built in public", "We build on free software: Whisper for speech, FFmpeg for video and audio, and WebAssembly to run them in the browser. Each tool’s technical code is published under an open license. Send bugs and ideas to bugs@freecrow.com."],
  ["Honest about the limits", "Whisper can stumble over background noise and overlapping voices. Old phones are slow, and long files take time. We would rather tell you that up front than sell you smoke."],
];
const TECH_ES: [string, string][] = [
  ["Código abierto", "El modelo de voz, Whisper, lo publica OpenAI con licencia MIT. El código técnico de cada herramienta de FreeCrow es público: puedes leerlo, auditarlo y ejecutar tu propia copia."],
  ["Confidencialidad", "El audio se decodifica y se transcribe dentro de la pestaña del navegador. Ninguna petición lleva tu archivo, así que no hay nada que interceptar, guardar o filtrar."],
  ["Disponibilidad e integridad", "Tras la primera vez, el navegador guarda el modelo en caché: el Transcriptor sigue funcionando sin conexión y no depende de nuestros servidores. Tu archivo original solo se lee; nunca se modifica."],
  ["100 % gratis", "Sin cuenta, sin límites de uso y sin plan de pago."],
];
const TECH_EN: [string, string][] = [
  ["Open source", "OpenAI publishes the Whisper speech model under the MIT license. Each FreeCrow tool’s technical code is public: you can read it, audit it and run your own copy."],
  ["Confidentiality", "Audio is decoded and transcribed inside the browser tab. No request contains your file, so there is nothing to intercept, store or leak."],
  ["Availability and integrity", "After the first run, the browser caches the model. The Transcriber keeps working offline and does not depend on our servers. Your original file is read only and never modified."],
  ["100% free", "No account, usage limits or paid plan."],
];
const VERIFY_ES = [
  "Abre las herramientas para desarrolladores del navegador (F12, o Cmd + Opción + I en Mac).",
  "Ve a la pestaña Red (Network) y vacía la lista.",
  "Transcribe un archivo. Verás cómo se descarga el modelo de voz (solo la primera vez) y cómo cargan los anuncios. Ninguna de esas peticiones lleva tu audio.",
  "Desconéctate de internet y transcribe otro archivo. Sigue funcionando.",
];
const VERIFY_EN = [
  "Open your browser’s developer tools (F12, or Cmd + Option + I on a Mac).",
  "Open the Network panel and clear the list.",
  "Transcribe a file. You will see the speech model download on the first run and the ads load. None of those requests contains your audio.",
  "Disconnect from the internet and transcribe another file. It still works.",
];

const COPY = {
  es: { title: "Principios", lead: "FreeCrow es un pequeño conjunto de herramientas que funcionan en tu ordenador, no cuestan nada y no piden nada a cambio. Esta página explica cómo las construimos y por qué, sin rodeos. Si algo de lo que pone aquí deja de ser cierto, es un fallo.", rulesTitle: "Las reglas", techTitle: "Garantías técnicas", verifyTitle: "Compruébalo tú mismo", verifyLead: "No tienes por qué creernos. Se comprueba en dos minutos:", fundingTitle: "Cómo se paga", funding: "Con los anuncios de la página. Cubren el alojamiento y el ancho de banda. La red publicitaria puede usar cookies, que puedes gestionar en la página de Cookies y anuncios, pero nunca tiene acceso a tus archivos: no salen de tu equipo.", codeTitle: "El código", code: "El código técnico de cada herramienta es público: léelo, compílalo, haz un fork. La interfaz y el material de marca no forman parte de él. Si encuentras un fallo, o algo en esta página que no se cumple, escribe a bugs@freecrow.com y lo arreglaremos.", end: "Eso es todo. Debajo de esta línea no hay letra pequeña.", tools: "Ver herramientas", rules: RULES_ES, tech: TECH_ES, verify: VERIFY_ES, links: ["Código fuente", "Licencia", "Informar de un error"] },
  en: { title: "Principles", lead: "FreeCrow is a small set of tools that run on your computer, cost nothing and ask for nothing in return. This page explains how and why we build them, plainly. If anything here stops being true, that is a bug.", rulesTitle: "The rules", techTitle: "Technical guarantees", verifyTitle: "Check it yourself", verifyLead: "You do not have to take our word for it. It takes two minutes to check:", fundingTitle: "How it is funded", funding: "Ads on the page cover hosting and bandwidth. The ad network may use cookies, which you can manage on the Cookies and ads page, but it never has access to your files: they stay on your device.", codeTitle: "The code", code: "Each tool’s technical code is public: read it, build it, fork it. The interface and brand assets are not part of it. If you find a bug, or something on this page that is not true, email bugs@freecrow.com and we will fix it.", end: "That is it. There is no fine print below this line.", tools: "View tools", rules: RULES_EN, tech: TECH_EN, verify: VERIFY_EN, links: ["Source code", "License", "Report a bug"] },
} as const;

export default function PrinciplesPage({ locale = "es" }: { locale?: Locale }) {
  const ch = useChrome();
  const c = COPY[locale];
  const P = ch.mob ? PM : ch.narrow ? PT : PD;
  const body = `margin:0;font-size:${P.body};line-height:1.65;color:var(--ink2,#3B4157);text-wrap:pretty;`;
  const h2 = `margin:0;position:${P.h2Pos};top:150px;align-self:start;font-size:${P.h2};line-height:1.05;letter-spacing:-0.035em;font-weight:800;`;
  const sec = `margin-top:${P.secGap};display:grid;grid-template-columns:${P.docCols};gap:${P.docGap};`;
  const num = `${MONO}font-size:13px;font-weight:700;color:var(--priText,#3A40C4);`;

  useEffect(() => {
    const title = `${c.title} · FreeCrow`;
    if (document.title !== title) document.title = title;
  }, [c.title]);

  return (
    <PageFrame ch={ch} locale={locale} active="prin" here={routeFor("principles", locale)} label={c.title}>
      <main style={sx(`min-width:0;padding-top:${P.heroTop};`)}>
        <section style={sx(`display:grid;grid-template-columns:${P.heroCols};gap:32px;align-items:end;`)}>
          <div style={sx("min-width:0;")}>
            <h1 style={sx(`margin:0;font-size:${P.h1};line-height:.98;letter-spacing:-0.045em;font-weight:800;`)}>{c.title}</h1>
            <p style={sx(`margin:22px 0 0;font-size:${P.lead};line-height:1.5;color:var(--ink2,#3B4157);max-width:640px;text-wrap:pretty;`)}>
              {c.lead}
            </p>
          </div>
          {ch.desk && <img src="/art/crow-think.svg" alt="" style={sx("width:200px;height:200px;display:block;justify-self:end;filter:var(--crow,none);transform:scaleX(-1);")} />}
        </section>

        <section style={sx(sec)}>
          <h2 style={sx(h2)}>{c.rulesTitle}</h2>
          <ol style={sx(`list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:${P.itemGap};`)}>
            {c.rules.map(([t, d], i) => (
              <li key={t} style={sx(`display:grid;grid-template-columns:${P.numCol} minmax(0,1fr);gap:12px;`)}>
                <span style={sx(`${num}padding-top:6px;`)}>{`0${i + 1}`}</span>
                <div style={sx("display:flex;flex-direction:column;gap:8px;min-width:0;")}>
                  <h3 style={sx(`margin:0;font-size:${P.h3};line-height:1.2;font-weight:800;letter-spacing:-0.02em;`)}>{t}</h3>
                  <p style={sx(body)}>{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section style={sx(sec)}>
          <h2 style={sx(h2)}>{c.techTitle}</h2>
          <dl style={sx(`margin:0;display:flex;flex-direction:column;gap:${P.itemGap};`)}>
            {c.tech.map(([t, d]) => (
              <div key={t} style={sx("display:flex;flex-direction:column;gap:8px;")}>
                <dt style={sx(`font-size:${P.h3};line-height:1.2;font-weight:800;letter-spacing:-0.02em;`)}>{t}</dt>
                <dd style={sx(body)}>{d}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section style={sx(sec)}>
          <h2 style={sx(h2)}>{c.verifyTitle}</h2>
          <div style={sx("display:flex;flex-direction:column;gap:22px;min-width:0;")}>
            <p style={sx(body)}>{c.verifyLead}</p>
            <ol style={sx("list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:16px;")}>
              {c.verify.map((d, i) => (
                <li key={d} style={sx(`display:grid;grid-template-columns:${P.numCol} minmax(0,1fr);gap:12px;`)}>
                  <span style={sx(`${num}padding-top:4px;`)}>{`0${i + 1}`}</span>
                  <span style={sx(`font-size:${P.body};line-height:1.6;color:var(--ink,#0F1222);text-wrap:pretty;`)}>{d}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section style={sx(sec)}>
          <h2 style={sx(h2)}>{c.fundingTitle}</h2>
          <p style={sx(body)}>{c.funding}</p>
        </section>

        <section style={sx(sec)}>
          <h2 style={sx(h2)}>{c.codeTitle}</h2>
          <div style={sx("display:flex;flex-direction:column;gap:20px;min-width:0;")}>
            <p style={sx(body)}>{c.code}</p>
            <div style={sx("display:flex;flex-wrap:wrap;gap:12px 28px;")}>
              {c.links.map((l, i) => { const href = i === 2 ? "mailto:bugs@freecrow.com" : routeFor("source", locale); return (
                <a key={l} href={href} className="fch-ul" style={sx(`display:flex;align-items:center;gap:8px;font-size:${P.body};font-weight:700;color:var(--priText,#3A40C4);text-decoration:none;`)}>
                  {l}<span style={mask("/art/i-arrow-ink.svg", "display:block;width:16px;height:16px;background:currentColor;")} />
                </a>
              ); })}
            </div>
          </div>
        </section>

        <section style={sx(sec)}>
          {ch.desk && <span />}
          <div style={sx("display:flex;flex-direction:column;align-items:flex-start;gap:22px;")}>
            <p style={sx(`margin:0;font-size:${P.h3};line-height:1.35;font-weight:700;letter-spacing:-0.015em;text-wrap:balance;`)}>{c.end}</p>
            <a href={routeFor("tools", locale)} className="fch-pri" style={sx("display:flex;align-items:center;gap:10px;height:52px;padding:0 22px;border-radius:13px;background:var(--pri,#3A40C4);color:#FFFFFF;font-size:16px;font-weight:800;text-decoration:none;")}>
              {c.tools}<span style={mask("/art/i-arrow-ink.svg", "display:block;width:18px;height:18px;background:#FFFFFF;")} />
            </a>
          </div>
        </section>
      </main>
    </PageFrame>
  );
}
