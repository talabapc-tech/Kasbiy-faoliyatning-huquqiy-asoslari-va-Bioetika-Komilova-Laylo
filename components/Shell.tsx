"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/components/Store";
import { Ic, IconDefs } from "@/components/Icons";
import { PROJECT } from "@/lib/project";
import { toOldUz } from "@/lib/uz";

const TABS: [string, string, string, string][] = [
  ["/", "home", "book", "Mavzular"],
  ["/tests/", "tests", "check", "Testlar"],
  ["/glossary/", "glossary", "abc", "Luğat"],
  ["/profile/", "profile", "chart", "Natijalar"],
  ["/settings/", "settings", "gear", "Sozlamalar"],
];

function tabOf(path: string) {
  if (path.startsWith("/t/")) return "home";
  if (path.startsWith("/tests") || path.startsWith("/final")) return "tests";
  if (path.startsWith("/glossary")) return "glossary";
  if (path.startsWith("/profile")) return "profile";
  if (path.startsWith("/settings")) return "settings";
  return "home";
}

/** Eski alifboda DOM matnlarini (vidjetlar innerHTML bilan çizadi) almaştiradi */
function useOldAlphabet(ref: React.RefObject<HTMLElement | null>, old: boolean) {
  useEffect(() => {
    const root = ref.current;
    if (!root || !old) return;
    let busy = false;
    const conv = (n: Node) => {
      if (n.nodeType === 3) {
        const p = n.parentElement;
        if (p && (p.closest("[data-no-conv]") || p.tagName === "SCRIPT" || p.tagName === "STYLE")) return;
        const v = n.nodeValue || "";
        const nv = toOldUz(v);
        if (nv !== v) n.nodeValue = nv;
      } else if (n.nodeType === 1) {
        const el = n as HTMLElement;
        if (el.hasAttribute("data-no-conv")) return;
        ["placeholder", "aria-label", "title"].forEach((a) => {
          const v = el.getAttribute(a);
          if (v) { const nv = toOldUz(v); if (nv !== v) el.setAttribute(a, nv); }
        });
        el.childNodes.forEach(conv);
      }
    };
    const run = (n: Node) => { if (busy) return; busy = true; try { conv(n); } finally { busy = false; } };
    run(root);
    const mo = new MutationObserver((muts) => {
      if (busy) return;
      muts.forEach((m) => {
        if (m.type === "characterData") run(m.target);
        else m.addedNodes.forEach(run);
      });
    });
    mo.observe(root, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  }, [ref, old]);
}

export function Shell({ children }: { children: React.ReactNode }) {
  const { t, alpha, sheet, closeSheet, viewer, closeViewer, topics, ready } = useStore();
  const path = usePathname() || "/";
  const tab = tabOf(path);
  const [solid, setSolid] = useState(false);
  const [mini, setMini] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useOldAlphabet(rootRef, alpha === "old");

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    try { setMini(localStorage.getItem(PROJECT.ls + "sbMini") === "true"); } catch {}
  }, []);
  useEffect(() => { document.documentElement.setAttribute("data-sb", mini ? "mini" : "full"); }, [mini]);
  useEffect(() => { window.scrollTo(0, 0); }, [path]);
  useEffect(() => { setZoomed(false); }, [viewer]);

  // yuqori navigatsiya
  let back: { href: string; label: string } | null = null;
  let title = "";
  if (path.startsWith("/t/")) {
    const n = Number(path.split("/")[2]);
    back = { href: "/", label: "Mavzular" };
    title = n + "-mavzu";
  } else if (path.startsWith("/final")) {
    back = { href: "/tests/", label: "Testlar" };
    title = "Yakuniy test";
  } else {
    title = TABS.find((x) => x[1] === tab)?.[3] || "";
  }
  void topics; void ready;

  const sbLabel = mini ? "Menyuni oçiş" : "Menyuni yiğiş";
  const zoomClick = (e: React.MouseEvent<HTMLImageElement>) => {
    const img = imgRef.current, sc = scrollRef.current;
    if (!img || !sc) return;
    const z = !zoomed;
    const rx = e.nativeEvent.offsetX / img.clientWidth, ry = e.nativeEvent.offsetY / img.clientHeight;
    setZoomed(z);
    if (z) requestAnimationFrame(() => {
      sc.scrollLeft = rx * img.clientWidth - sc.clientWidth / 2;
      sc.scrollTop = ry * img.clientHeight - sc.clientHeight / 2;
    });
  };

  return (
    <div id="app" ref={rootRef}>
      <IconDefs />
      <header className={`nav ${solid ? "solid" : ""}`} id="nav">
        <div className="nav-in">
          {back ? (
            <Link className="nav-back" href={back.href}><Ic id="back" /><span>{t(back.label)}</span></Link>
          ) : <span />}
          <div className="nav-title">{t(title)}</div>
          <div className="nav-right" />
        </div>
      </header>

      <main id="view" className="view">
        <div key={path + alpha} className={`page ${path.startsWith("/t/") || path.startsWith("/final") ? "page-push" : "page-fade"}`}>
          {children}
        </div>
      </main>

      <nav className="tabbar" id="tabbar">
        <div className="tb-brand">
          <div className="tb-logo">{PROJECT.logo}</div>
          <div className="tb-btxt"><b>{t(PROJECT.brandTitle)}</b><small>{t(PROJECT.brandSub)}</small></div>
          <button
            className="sb-tog" id="sbTog" type="button" aria-label={t(sbLabel)} title={t(sbLabel)}
            onClick={() => { const v = !mini; setMini(v); try { localStorage.setItem(PROJECT.ls + "sbMini", String(v)); } catch {} }}
          ><Ic id="back" /></button>
        </div>
        <div className="tb-links">
          {TABS.map(([href, key, icon, label]) => (
            <Link key={key} href={href} className={tab === key ? "on" : ""} title={t(label)}>
              <Ic id={icon} /><span>{t(label)}</span>
            </Link>
          ))}
        </div>
        <div className="tb-foot"><div>{t(PROJECT.foot1)}</div><small>{t(PROJECT.foot2)}</small></div>
      </nav>

      {viewer && (
        <div className="viewer anim-in">
          <div className="viewer-bar">
            <span>{t(viewer.title)}</span>
            <button className="viewer-close" aria-label={t("Yopiş")} onClick={closeViewer}><Ic id="x" /></button>
          </div>
          <div className={`viewer-scroll ${zoomed ? "zoomed" : ""}`} ref={scrollRef}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img ref={imgRef} src={viewer.src} alt={viewer.title} onClick={zoomClick} />
          </div>
          <div className="viewer-hint">{t("Kattalaştiriş uçun ikki marta bosing")}</div>
        </div>
      )}

      {sheet && (
        <div className="sheet-wrap anim-in" onClick={(e) => { if ((e.target as HTMLElement).closest("[data-close]")) closeSheet(); }}>
          <div className="sheet-dim" data-close />
          <div className="sheet" role="dialog" aria-modal="true">
            <div className="sheet-grab" />
            <div>{sheet}</div>
          </div>
        </div>
      )}
    </div>
  );
}
