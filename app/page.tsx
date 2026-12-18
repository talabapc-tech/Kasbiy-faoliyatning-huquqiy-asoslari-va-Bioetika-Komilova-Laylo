"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/components/Store";
import { Ic, Ring } from "@/components/Icons";
import { DirSeg, Stat } from "@/components/Parts";
import { TopicRow } from "@/components/TopicRow";
import { AboutSheet } from "@/components/AboutSheet";

export default function Home() {
  const { app, dir, topics, isRead, t, openSheet } = useStore();
  const M = app.module, d = app.directions[dir];
  const readN = topics.filter(isRead).length;
  const next = topics.find((x) => !isRead(x));
  const pct = Math.round((readN / topics.length) * 100);
  return (
    <div>
      <div className="eyebrow">{t(M.year)}</div>
      <div className="large-title">{t("Mavzular")}</div>
      <div className="hero" role="button" tabIndex={0} onClick={() => openSheet(<AboutSheet />)} onKeyDown={(e) => { if (e.key === "Enter") openSheet(<AboutSheet />); }}>
        <small>{t("Raqamli taʼlim resursi")}</small>
        <h1>{t(M.title)}</h1>
        <p>{t(M.author)} · {t(M.org)}</p>
        <div className="chips">
          <span className="chip">{d.code} – {t(d.name)}</span>
          {M.semester && <span className="chip">{t(M.semester)}</span>}
          <span className="chip">{d.hours.jami} {t("soat")}</span>
        </div>
      </div>
      <DirSeg big />
      <div className="stats stagger" style={{ marginTop: 12 }}>
        <Stat v={d.hours.jami} l="Jami soat" />
        <Stat v={d.hours.nazariy} l="Nazariy" c="c-blue" />
        <Stat v={d.hours.amaliy} l="Amaliy" c="c-orange" />
        <Stat v={d.hours.mustaqil} l="Mustaqil iş" c="c-green" />
      </div>
      <div className="section-h">{t("Özlaştiriş")}</div>
      <div className="group">
        <Link className="row" style={{ "--inset": "16px" } as React.CSSProperties} href={`/t/${next ? next.n : 1}/`}>
          <Ring p={pct} color="green" sm />
          <div className="grow">
            <div className="t"><b>{readN} / {topics.length}</b> {t("mavzu örganildi")}</div>
            <div className="s">{next ? `${t("Davom ettiriş:")} ${next.n}-${t("mavzu")}` : t("Barça mavzular örganildi ✓")}</div>
          </div>
          <Ic id="chev" cls="chev" />
        </Link>
      </div>
      <div className="section-h">{t(d.name)}{d.groups ? ` (${t(d.groups)})` : ""} · {topics.length} {t("mavzu")}</div>
      <div className="group">
        <div className="sec-grid stagger">
          {topics.map((tp, i) => <TopicRow key={dir + tp.n} tp={tp} i={i} />)}
        </div>
      </div>
      <div className="footer">{t(M.author)} · {t(M.org)}<br />{t(M.region)}, {t(M.year)}</div>
    </div>
  );
}
