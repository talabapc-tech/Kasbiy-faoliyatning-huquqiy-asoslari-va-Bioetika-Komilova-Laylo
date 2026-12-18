"use client";

import React from "react";
import { useStore } from "@/components/Store";

const Kv = ({ k, v }: { k: string; v: string }) => {
  const { t } = useStore();
  return (
    <div className="row" style={{ "--inset": "16px", cursor: "default" } as React.CSSProperties}>
      <div className="grow"><div className="s" style={{ margin: "0 0 2px" }}>{t(k)}</div><div className="t">{t(v)}</div></div>
    </div>
  );
};

export function AboutSheet() {
  const { app, t } = useStore();
  const M = app.module;
  const dirs = Object.values(app.directions).map((d) => `${d.code} – ${d.name}`).join("; ");
  return (
    <>
      <div className="large-title" style={{ fontSize: 26, marginTop: 4 }}>{t("Resurs haqida")}</div>
      <div className="group">
        <Kv k="Fan" v={M.title} /><Kv k="Muallif" v={M.author} /><Kv k="Muassasa" v={M.org} /><Kv k="Hudud" v={M.region} />
        <Kv k="Öquv yili" v={M.year} /><Kv k="Yönaliş" v={dirs} />
      </div>
      <p className="section-f">{t("Natijalar (örganilgan mavzular, test ballari) faqat şu qurilmaning brauzerida saqlanadi.")}</p>
      <div className="btn-row"><button className="btn gray" data-close>{t("Yopiş")}</button></div>
    </>
  );
}
