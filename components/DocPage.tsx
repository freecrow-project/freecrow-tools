"use client";

import { useEffect, useState, type ReactNode } from "react";
import { sx } from "@/lib/sx";
import { docNav, docTarget, getDoc, segs, updatedLabel, type DocBlock, type Seg } from "@/lib/docs";
import type { Locale } from "@/lib/i18n";
import { routeFor } from "@/lib/locale";
import type { DocKey } from "@/lib/tools";
import { MONO, PageFrame, mask, useChrome } from "./SiteChrome";

const DD = {
  heroTop: "64px", h1: "52px", lead: "20px", h2: "25px", h3: "18px", body: "17px",
  docCols: "200px minmax(0,1fr)", docGap: "48px", navPos: "sticky", navDir: "column", navMargin: "0", navPad: "0",
  secTop: "52px", kvCols: "190px minmax(0,1fr)", kvGap: "10px 24px", kvDdMb: "0", modCols: "250px minmax(0,1fr)",
  faqPad: "6px 28px", faqRow: "20px 0", faqQ: "18px", faqAnsR: "50px",
};
const DM: typeof DD = {
  heroTop: "20px", h1: "38px", lead: "17px", h2: "22px", h3: "17px", body: "16px",
  docCols: "minmax(0,1fr)", docGap: "24px", navPos: "static", navDir: "row", navMargin: "0 -20px", navPad: "0 20px",
  secTop: "40px", kvCols: "minmax(0,1fr)", kvGap: "0", kvDdMb: "12px", modCols: "minmax(0,1fr)",
  faqPad: "2px 18px", faqRow: "18px 0", faqQ: "17px", faqAnsR: "0",
};
const CONSENT_KEY = "fc-consent";
const arrowCss = (size: number) => mask("/art/i-arrow-ink.svg", `display:block;width:${size}px;height:${size}px;background:currentColor;`);

function Text({ str }: { str: string }) {
  return (
    <>
      {segs(str).map((s: Seg, i) =>
        s.kind === "mail" ? (
          <a key={i} href={s.href} style={sx("font-weight:700;")}>{s.t}</a>
        ) : s.kind === "link" ? (
          <a key={i} href={s.href} target="_blank" rel="noopener noreferrer" className="fch-link" style={sx("font-weight:600;color:var(--ink,#0F1222);text-decoration:underline;text-decoration-color:var(--line2,#C9CEDB);text-underline-offset:4px;overflow-wrap:anywhere;")}>{s.t}</a>
        ) : s.kind === "ph" ? (
          <span key={i} style={sx(`${MONO}font-size:.86em;font-weight:500;color:var(--ink,#0F1222);box-shadow:inset 0 -0.5em 0 var(--mark,rgba(245,165,36,.42));`)}>{s.t}</span>
        ) : s.kind === "dz" ? (
          <span key={i} style={sx(`${MONO}font-size:.86em;color:var(--ink3,#5F6579);`)}>{s.t}</span>
        ) : (
          <span key={i}>{s.t}</span>
        ),
      )}
    </>
  );
}

const asStr = (x: unknown) => (typeof x === "string" ? x : "");
const asList = (x: unknown) => (Array.isArray(x) ? (x as unknown[]) : []);

export default function DocPage({ page, locale = "es" }: { page: DocKey; locale?: Locale }) {
  const ch = useChrome();
  const D = ch.mob ? DM : DD;
  const doc = getDoc(page, locale);
  const [open, setOpen] = useState("0-0");
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    try {
      setConsent(window.localStorage.getItem(CONSENT_KEY) === "personalized");
    } catch {}
    const title = `${doc.title} · FreeCrow`;
    if (document.title !== title) document.title = title;
  }, [doc.title]);

  const toggleConsent = () => {
    const v = !consent;
    try {
      window.localStorage.setItem(CONSENT_KEY, v ? "personalized" : "basic");
    } catch {}
    setConsent(v);
  };

  const linkBlock = (label: string, target: string, key: string | number) => (
    <a key={key} href={docTarget(target, locale)} className="fch-link" style={sx(`align-self:flex-start;display:flex;align-items:center;gap:8px;font-size:${D.body};font-weight:700;color:var(--ink,#0F1222);text-decoration:underline;text-decoration-color:var(--line2,#C9CEDB);text-underline-offset:6px;`)}>
      {label}<span style={arrowCss(16)} />
    </a>
  );

  const block = (b: DocBlock, si: number, bi: number): ReactNode => {
    if (typeof b === "string") {
      return <p key={bi} style={sx(`margin:0;font-size:${D.body};line-height:1.65;color:var(--ink2,#3B4157);text-wrap:pretty;`)}><Text str={b} /></p>;
    }
    const [k, a, c] = b;
    if (k === "ul") {
      return (
        <ul key={bi} style={sx("margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px;")}>
          {asList(a).map((it, i) => (
            <li key={i} style={sx(`display:grid;grid-template-columns:18px minmax(0,1fr);font-size:${D.body};line-height:1.6;color:var(--ink2,#3B4157);`)}>
              <span style={sx("width:6px;height:6px;border-radius:50%;background:var(--priText,#3A40C4);margin-top:11px;")} />
              <span style={sx("text-wrap:pretty;")}><Text str={asStr(it)} /></span>
            </li>
          ))}
        </ul>
      );
    }
    if (k === "kv") {
      return (
        <dl key={bi} style={sx(`margin:0;display:grid;grid-template-columns:${D.kvCols};gap:${D.kvGap};`)}>
          {asList(a).map((row, i) => {
            const [kk, v] = asList(row);
            return [
              <dt key={`k${i}`} style={sx("font-size:15px;line-height:1.6;font-weight:700;color:var(--ink,#0F1222);")}>{asStr(kk)}</dt>,
              <dd key={`v${i}`} style={sx(`margin:0 0 ${D.kvDdMb};font-size:${D.body};line-height:1.6;color:var(--ink2,#3B4157);`)}><Text str={asStr(v)} /></dd>,
            ];
          })}
        </dl>
      );
    }
    if (k === "h3") {
      return <h3 key={bi} style={sx(`margin:14px 0 0;font-size:${D.h3};line-height:1.25;font-weight:800;letter-spacing:-0.015em;`)}>{asStr(a)}</h3>;
    }
    if (k === "mods") {
      return (
        <ul key={bi} style={sx("margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:12px;")}>
          {asList(a).map((row, i) => {
            const [kk, v] = asList(row);
            return (
              <li key={i} style={sx(`display:grid;grid-template-columns:${D.modCols};gap:2px 20px;`)}>
                <code style={sx(`${MONO}font-size:14px;line-height:1.75;font-weight:500;color:var(--priText,#3A40C4);overflow-wrap:anywhere;`)}>{asStr(kk)}</code>
                <span style={sx("font-size:16px;line-height:1.6;color:var(--ink2,#3B4157);text-wrap:pretty;")}>{asStr(v)}</span>
              </li>
            );
          })}
        </ul>
      );
    }
    if (k === "link") return linkBlock(asStr(a), asStr(c), bi);
    if (k === "faq") {
      return (
        <div key={bi} style={sx(`background:var(--surface,#FFFFFF);border:1px solid var(--line,#E1E4EE);border-radius:22px;padding:${D.faqPad};`)}>
          {asList(a).map((row, i) => {
            const [q, ans, ll, lt] = asList(row).map(asStr);
            const key = `${si}-${i}`;
            const on = open === key;
            return (
              <div key={key} style={sx(`border-top:${i ? "1px solid var(--line,#E1E4EE)" : "0"};`)}>
                <button onClick={() => setOpen(on ? "" : key)} aria-expanded={on} style={sx(`width:100%;display:flex;align-items:center;gap:16px;padding:${D.faqRow};background:none;border:0;color:var(--ink,#0F1222);text-align:left;cursor:pointer;`)}>
                  <span style={sx(`flex:1;font-size:${D.faqQ};line-height:1.3;font-weight:700;letter-spacing:-0.015em;`)}>{q}</span>
                  <span style={sx(`width:34px;height:34px;border-radius:50%;border:1px solid ${on ? "var(--ink,#0F1222)" : "var(--line2,#C9CEDB)"};background:${on ? "var(--ink,#0F1222)" : "transparent"};display:grid;place-items:center;flex:none;transition:background .2s;`)}>
                    <span style={mask("/art/i-chev-ink.svg", `display:block;width:16px;height:16px;background:${on ? "var(--inv,#F7F8FC)" : "var(--ink,#0F1222)"};transform:${on ? "rotate(180deg)" : "none"};transition:transform .25s;`)} />
                  </span>
                </button>
                {on && (
                  <div style={sx(`margin:-4px ${D.faqAnsR} 22px 0;display:flex;flex-direction:column;align-items:flex-start;gap:12px;animation:fcIn .25s ease-out both;`)}>
                    <p style={sx("margin:0;font-size:16px;line-height:1.6;color:var(--ink2,#3B4157);text-wrap:pretty;")}><Text str={ans} /></p>
                    {ll && (
                      <a href={docTarget(lt, locale)} className="fch-link" style={sx("display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;color:var(--ink,#0F1222);text-decoration:underline;text-decoration-color:var(--line2,#C9CEDB);text-underline-offset:6px;")}>
                        {ll}<span style={arrowCss(15)} />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      );
    }
    if (k === "consent") {
      return (
        <div key={bi} style={sx("display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;")}>
          <button onClick={toggleConsent} aria-pressed={consent} style={sx(`display:flex;align-items:center;gap:12px;min-height:44px;padding:0;border:0;background:none;cursor:pointer;color:var(--ink,#0F1222);font-size:${D.body};font-weight:700;`)}>
            <span style={sx(`position:relative;flex:none;width:46px;height:28px;border-radius:999px;background:${consent ? "#3A40C4" : "var(--line2,#C9CEDB)"};transition:background .2s;`)}>
              <span style={sx(`position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#FFFFFF;box-shadow:0 1px 3px rgba(15,18,34,.35);transform:${consent ? "translateX(18px)" : "none"};transition:transform .2s;`)} />
            </span>
            {locale === "en" ? "Personalised ads" : "Anuncios personalizados"}
          </button>
          <span style={sx("font-size:15px;color:var(--ink3,#5F6579);")}>{consent ? (locale === "en" ? "On. The ad network may use cookies to tailor ads." : "Activados. La red publicitaria puede usar cookies para adaptar los anuncios.") : (locale === "en" ? "Off. You will only see non-personalised ads." : "Desactivados. Solo verás anuncios no personalizados.")}</span>
        </div>
      );
    }
    return null;
  };

  return (
    <PageFrame ch={ch} locale={locale} here={routeFor(page, locale)} label={doc.title}>
      <main style={sx(`min-width:0;padding-top:${D.heroTop};`)}>
        <div style={sx(`display:grid;grid-template-columns:${D.docCols};gap:${D.docGap};align-items:start;`)}>
          <nav data-noscroll="" aria-label={locale === "en" ? "Site information" : "Información del sitio"} style={sx(`position:${D.navPos};top:150px;display:flex;flex-direction:${D.navDir};gap:2px;overflow-x:auto;margin:${D.navMargin};padding:${D.navPad};`)}>
            {docNav(locale).map(([k, name]) => {
              const on = k === page;
              return (
                <a key={k} href={routeFor(k, locale)} aria-current={on ? "page" : undefined} className="fch-nav" style={sx(`flex:none;display:flex;align-items:center;min-height:40px;padding:0 12px;border-radius:10px;font-size:15px;font-weight:${on ? 800 : 600};color:${on ? "var(--ink,#0F1222)" : "var(--ink2,#3B4157)"};background:${on ? "var(--hover,#E9EBF3)" : "transparent"};text-decoration:none;white-space:nowrap;`)}>
                  {name}
                </a>
              );
            })}
          </nav>
          <article style={sx("min-width:0;max-width:720px;")}>
            <h1 style={sx(`margin:0;font-size:${D.h1};line-height:1;letter-spacing:-0.04em;font-weight:800;text-wrap:balance;`)}>{doc.title}</h1>
            <p style={sx(`margin:20px 0 0;font-size:${D.lead};line-height:1.5;color:var(--ink2,#3B4157);text-wrap:pretty;`)}><Text str={doc.lead} /></p>
            {doc.updated && <p style={sx(`margin:16px 0 0;${MONO}font-size:13px;color:var(--ink3,#5F6579);`)}>{updatedLabel(locale)}</p>}
            {doc.secs.map(([h, blocks], si) => (
              <section key={h} style={sx(`margin-top:${D.secTop};display:flex;flex-direction:column;gap:16px;`)}>
                <h2 style={sx(`margin:0;font-size:${D.h2};line-height:1.15;letter-spacing:-0.025em;font-weight:800;`)}>{h}</h2>
                {blocks.map((b, bi) => block(b, si, bi))}
              </section>
            ))}
          </article>
        </div>
      </main>
    </PageFrame>
  );
}
