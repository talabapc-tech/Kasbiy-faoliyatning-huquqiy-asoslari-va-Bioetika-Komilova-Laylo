"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/components/Store";
import { Ic, Ring } from "@/components/Icons";
import { DirSeg, Stat } from "@/components/Parts";
import { grade } from "@/lib/uz";

export default function Profile() {
  const { dir, final, topics, isRead, getScore, t } = useStore();
  const readN = topics.filter(isRead).length;
  const pct = Math.round((readN / topics.length) * 100);
  const sc = topics.map(getScore).filter((x): x is number => x != null);
  const avg = sc.length ? Math.round(sc.reduce((a, b) => a + b, 0) / sc.length) : null;
  const fb = final[dir];
  return (
    <div>
      <div className="large-title">{t("Natijalar")}</div>
      <DirSeg />
      <div className="card" style={{ textAlign: "center", marginTop: 12, padding: "22px 16px" }}>
        <Ring p={pct} color="green" />
        <p style={{ margin: "12px 0 0" }}><b>{readN} / {topics.length}</b> {t("mavzu örganildi")}</p>
      </div>
      <div className="stats stagger" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        <Stat v={`${sc.length}/${topics.length}`} l="Topşirilgan test" c="c-blue" />
        <Stat v={avg != null ? `${avg}%` : "—"} l="Örtaça natija" c="c-orange" />
        <Stat v={fb != null ? `${fb}%` : "—"} l="Yakuniy test" c="c-indigo" />
      </div>
      <div className="group" style={{ marginTop: 12 }}>
        <Link className="row c-indigo" href="/settings/">
          <div className="ic"><Ic id="gear" /></div>
          <div className="grow"><div className="t">{t("Sozlamalar")}</div><div className="s">{t("Alifbo, köriniş, matn ölçami, test izohlari")}</div></div>
          <Ic id="chev" cls="chev" />
        </Link>
      </div>
      <div className="section-h">{t("Mavzular")}</div>
      <div className="group">
        <div className="sec-grid stagger">
          {topics.map((tp, i) => {
            const s = getScore(tp);
            return (
              <Link key={dir + tp.n} className={`row c-${tp.color}`} href={`/t/${tp.n}/`} style={{ "--i": i } as React.CSSProperties}>
                <div className="ic">{tp.n}</div>
                <div className="grow">
                  <div className="t">{t(tp.title)}</div>
                  <div className="s">
                    {isRead(tp) ? <span style={{ color: "var(--green)" }}>✓ {t("Örganilgan")}</span> : t("Örganilmagan")} · {t("Test:")} {s != null ? <b style={{ color: `var(--${grade(s)[1]})` }}>{s}%</b> : "—"}
                  </div>
                </div>
                <Ic id="chev" cls="chev" />
              </Link>
            );
          })}
        </div>
      </div>
      <p className="section-f">{t("Natijalar faqat şu qurilmaning brauzerida saqlanadi.")}</p>
    </div>
  );
}
