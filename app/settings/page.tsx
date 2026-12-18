"use client";

import React, { useRef } from "react";
import { useStore } from "@/components/Store";
import { Ic } from "@/components/Icons";
import { AboutSheet } from "@/components/AboutSheet";
import { PROJECT } from "@/lib/project";

const inset = { "--inset": "16px" } as React.CSSProperties;

function Radio({ title, sub, active, onClick }: { title: React.ReactNode; sub?: React.ReactNode; active: boolean; onClick: () => void }) {
  return (
    <button className="row" style={inset} onClick={onClick}>
      <div className="grow"><div className="t">{title}</div>{sub && <div className="s">{sub}</div>}</div>
      <span className={`radio-dot${active ? " on" : ""}`} />
    </button>
  );
}
function Switch({ title, sub, on, onClick }: { title: string; sub: string; on: boolean; onClick: () => void }) {
  return (
    <button className="row" style={inset} role="switch" aria-checked={on} onClick={onClick}>
      <div className="grow"><div className="t">{title}</div><div className="s">{sub}</div></div>
      <span className={`sw${on ? " on" : ""}`} />
    </button>
  );
}

export default function Settings() {
  const S = useStore();
  const { t, alpha, setAlpha, theme, setTheme, fs, setFs, exWrong, exRight, setEx, openSheet, closeSheet, app, dir, read, score, final } = S;
  const fileRef = useRef<HTMLInputElement>(null);
  const M = app.module;

  const exp = () => {
    const snap = { app: PROJECT.exportName, date: new Date().toISOString(), dir, read, score, final };
    const blob = new Blob([JSON.stringify(snap, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = PROJECT.exportName + "-natijalar.json";
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 600);
  };
  const imp = (f: File) => {
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const d = JSON.parse(String(rd.result));
        if (!d || typeof d !== "object") throw 0;
        S.importResults(d);
        openSheet(<><div className="large-title" style={{ fontSize: 24, marginTop: 4 }}>{t("Tiklandi")}</div><p className="muted">{t("Natijalar zaxira faylidan muvaffaqiyatli tiklandi.")}</p><div className="btn-row"><button className="btn" data-close>{t("Yaxşi")}</button></div></>);
      } catch {
        openSheet(<><div className="large-title" style={{ fontSize: 24, marginTop: 4 }}>{t("Xatolik")}</div><p className="muted">{t("Fayl formati notöğri. Faqat şu ilovadan saqlangan JSON faylni tanlang.")}</p><div className="btn-row"><button className="btn gray" data-close>{t("Yopiş")}</button></div></>);
      }
    };
    rd.readAsText(f);
  };
  const reset = () => openSheet(
    <>
      <div className="large-title" style={{ fontSize: 24, marginTop: 4 }}>{t("Natijalarni tozalaysizmi?")}</div>
      <p className="muted">{t("Barça örganilgan mavzular va test natijalari öçiriladi. Sozlamalar (alifbo, mavzu, matn ölçami) saqlanib qoladi.")}</p>
      <div className="btn-row">
        <button className="btn gray" data-close>{t("Bekor qiliş")}</button>
        <button className="btn" style={{ background: "var(--red)" }} onClick={() => { S.resetResults(); closeSheet(); }}>{t("Tozalaş")}</button>
      </div>
    </>
  );

  return (
    <div>
      <div className="eyebrow">{t("Öqiş qulayliklari")}</div>
      <div className="large-title">{t("Sozlamalar")}</div>
      <div className="settings-grid stagger">
        <div>
          <div className="section-h">{t("Alifbo (yozuv tizimi)")}</div>
          <div className="group">
            <Radio title={t("Yangi özbek lotin alifbosi")} sub={<>{t("Standart")} · <span data-no-conv>ş, ç, ö, ğ</span></>} active={alpha === "new"} onClick={() => setAlpha("new")} />
            <Radio title={t("Anʼanaviy (eski) lotin alifbosi")} sub={<>{t("Öqişga qulay muqobil")} · <span data-no-conv>sh, ch, oʻ, gʻ</span></>} active={alpha === "old"} onClick={() => setAlpha("old")} />
          </div>
          <p className="section-f">{t("Tanlangan alifbo barça maʼruza, test, luğat, şkala va menyularga darhol qöllaniladi.")}</p>
          {!PROJECT.forceLight && (
            <>
              <div className="section-h">{t("Köriniş (mavzu)")}</div>
              <div className="group">
                <Radio title={t("Tizim böyiça")} sub={t("Qurilma sozlamasiga moslaşadi")} active={theme === "auto"} onClick={() => setTheme("auto")} />
                <Radio title={t("Yoruğ rejim")} active={theme === "light"} onClick={() => setTheme("light")} />
                <Radio title={t("Qoronği rejim")} active={theme === "dark"} onClick={() => setTheme("dark")} />
              </div>
            </>
          )}
          <div className="section-h">{t("Matn ölçami")}</div>
          <div className="group">
            <div className="seg-fs">
              {([["sm", "Kiçik", "13px"], ["md", "Oddiy", "15px"], ["lg", "Katta", "17px"], ["xl", "Juda katta", "18px"]] as const).map((x) => (
                <button key={x[0]} className={fs === x[0] ? "on" : ""} style={{ fontSize: x[2] }} onClick={() => setFs(x[0])}>{t(x[1])}</button>
              ))}
            </div>
          </div>
        </div>
        <div>
          <div className="section-h">{t("Test sozlamalari")}</div>
          <div className="group">
            <Switch title={t("Xato javobda izoh körsatiş")} sub={t("Notöğri javob bosilganda töğri javob va qisqa izoh çiqadi")} on={exWrong} onClick={() => setEx("exWrong", !exWrong)} />
            <Switch title={t("Töğri javobda ham izoh körsatiş")} sub={t("Bilimni mustahkamlaş uçun har savoldan keyin izoh çiqadi")} on={exRight} onClick={() => setEx("exRight", !exRight)} />
          </div>
          <div className="section-h">{t("Maʼlumotlar va zaxira")}</div>
          <div className="group">
            <button className="row c-blue" onClick={exp}><div className="ic"><Ic id="download" /></div><div className="grow"><div className="t">{t("Natijalarni zaxiralaş (JSON)")}</div><div className="s">{t("Örganilgan mavzular va test natijalarini faylga saqlaş")}</div></div><Ic id="chev" cls="chev" /></button>
            <button className="row c-teal" onClick={() => fileRef.current?.click()}><div className="ic"><Ic id="flip" /></div><div className="grow"><div className="t">{t("Zaxiradan tiklaş")}</div><div className="s">{t("Avval saqlangan JSON faylni yuklaş")}</div></div><Ic id="chev" cls="chev" /></button>
            <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) imp(f); e.target.value = ""; }} />
            <button className="row" style={inset} onClick={reset}><div className="grow"><div className="t" style={{ color: "var(--red)", fontWeight: 600 }}>{t("Barça natijalarni tozalaş")}</div><div className="s">{t("Örganilgan mavzular va test natijalari öçiriladi")}</div></div></button>
          </div>
          <div className="section-h">{t("Ilova haqida")}</div>
          <div className="group">
            <button className="row c-indigo" onClick={() => openSheet(<AboutSheet />)}><div className="ic"><Ic id="info" /></div><div className="grow"><div className="t">{t("Resurs haqida")}</div><div className="s">{t(M.author)} · {t(M.org)}</div></div><Ic id="chev" cls="chev" /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
