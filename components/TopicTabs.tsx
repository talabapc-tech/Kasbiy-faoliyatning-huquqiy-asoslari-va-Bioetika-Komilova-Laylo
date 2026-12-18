"use client";

import React, { useState } from "react";
import { useStore } from "@/components/Store";
import { Ic } from "@/components/Icons";
import { Flashcards, Quiz, TermRow, Widget, prepQs } from "@/components/Parts";
import { BlockData, Gloss, TopicView } from "@/lib/types";
import { posterSrc } from "@/lib/blocks";
import { uzCmp } from "@/lib/uz";

const esc = (s: string) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] as string));

function BlockHead({ ds, i, tp }: { ds: BlockData[]; i: number; tp: TopicView }) {
  const { app, t } = useStore();
  if (ds.length < 2) return null;
  return <div className="block-sep">{i + 1}-{t("qism")} · {t(app.blocks[tp.blocks[i]].short)}</div>;
}

const Card = ({ icon, title, children, cls }: { icon: string; title: string; children: React.ReactNode; cls?: string }) => {
  const { t } = useStore();
  return <div className={`card ${cls || ""}`}><h3><Ic id={icon} />{t(title)}</h3>{children}</div>;
};

/* ---- Maʼruza ---- */
export function LectureTab({ tp, ds, toTest }: { tp: TopicView; ds: BlockData[]; toTest: () => void }) {
  const { t, isRead, setRead } = useStore();
  const done = isRead(tp);
  return (
    <div>
      {ds.map((d, i) => (
        <div key={i}>
          <BlockHead ds={ds} i={i} tp={tp} />
          <div className="lec-meta stagger">
            <div style={{ "--i": 0 } as React.CSSProperties}><Card icon="spark" title="Maşğulot maqsadi"><p>{t(d.goal || "")}</p></Card></div>
            {d.plan && d.plan.length > 0 && <div style={{ "--i": 1 } as React.CSSProperties}><Card icon="book" title="Maʼruza rejasi"><ol>{d.plan.map((p, k) => <li key={k}>{t(p)}</li>)}</ol></Card></div>}
            {d.know && d.know.length > 0 && <div style={{ "--i": 2 } as React.CSSProperties}><Card icon="check" title="Öquvçi bilişi kerak"><ul>{d.know.map((p, k) => <li key={k}>{t(p)}</li>)}</ul></Card></div>}
            {d.keywords && d.keywords.length > 0 && <div style={{ "--i": 3 } as React.CSSProperties}><Card icon="abc" title="Kalit sözlar"><div className="chips">{d.keywords.map((k, j) => <span key={j} className="chip">{t(k)}</span>)}</div></Card></div>}
          </div>
          {(d.lecture || []).map((s, k) => (
            <article key={k} className="lec reveal" dangerouslySetInnerHTML={{ __html: `<h2>${esc(s.h)}</h2>${s.html}` }} />
          ))}
          {d.selfwork && <Card icon="person" title="Mustaqil iş" cls="c-green"><p>{t(d.selfwork)}</p></Card>}
        </div>
      ))}
      <div className="btn-row">
        <button className={`btn ${done ? "gray" : "green"}`} onClick={() => setRead(tp, !done)}>{done ? t("✓ Örganilgan (bekor qiliş)") : t("Öqib çiqdim ✓")}</button>
      </div>
      <div className="btn-row"><button className="btn tinted" onClick={toTest}>{t("Bilimni sinaş: test →")}</button></div>
    </div>
  );
}

/* ---- Plakatlar ---- */
export function PostersTab({ tp }: { tp: TopicView }) {
  const { t, openViewer } = useStore();
  if (!tp.posters.length) {
    return <div className="card"><h3><Ic id="img" />{t("Plakat")}</h3><p className="muted">{t("Bu mavzu uçun alohida plakat yöq.")}</p></div>;
  }
  return (
    <>
      <div className="posters stagger">
        {tp.posters.map((p, i) => (
          <button key={p[0]} className="poster" style={{ "--i": i } as React.CSSProperties} onClick={() => openViewer(posterSrc(p[0]), p[1])}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img loading="lazy" src={posterSrc(p[0])} alt={t(p[1])} />
            <div>{t(p[1])}<small>{t("Infografika-plakat · kattalaştiriş uçun bosing")}</small></div>
          </button>
        ))}
      </div>
      <p className="section-f">{t("Plakatlar — körgazmali öquv materiallari. Darsda proyektor orqali körsatiş yoki çop etiş mumkin.")}</p>
    </>
  );
}

/* ---- Test ---- */
export function TestTab({ tp, ds }: { tp: TopicView; ds: BlockData[] }) {
  const { t, getScore, setScore } = useStore();
  const [run, setRun] = useState(false);
  const all = ds.flatMap((d) => d.tests || []);
  if (!all.length) return <div className="empty">{t("Test savollari yöq.")}</div>;
  if (run) return <Quiz make={() => prepQs(all)} onDone={(p) => setScore(tp, p)} />;
  const best = getScore(tp);
  return (
    <div className="card" style={{ textAlign: "center" }}>
      <h3 style={{ justifyContent: "center" }}><Ic id="check" />{t("Mavzu böyiça test")}</h3>
      <p className="muted">{all.length} {t("ta savol · javob variantlari har safar aralaştiriladi")}</p>
      {best != null && <p>{t("Eng yaxşi natija:")} <b>{best}%</b></p>}
      <div className="btn-row"><button className="btn" onClick={() => setRun(true)}>{t("Testni boşlaş")}</button></div>
    </div>
  );
}

/* ---- Luğat ---- */
export function mergeGloss(ds: BlockData[]): Gloss[] {
  const seen: Record<string, 1> = {};
  const out: Gloss[] = [];
  ds.forEach((d) => (d.glossary || []).forEach((g) => { const k = g.t.toLowerCase(); if (!seen[k]) { seen[k] = 1; out.push(g); } }));
  return out.sort(uzCmp);
}
export function GlossaryTab({ ds }: { ds: BlockData[] }) {
  const { t } = useStore();
  const [fc, setFc] = useState(false);
  const gl = mergeGloss(ds);
  if (fc) return <Flashcards list={gl} back={() => setFc(false)} />;
  return (
    <>
      <div className="btn-row" style={{ margin: "0 0 14px" }}><button className="btn tinted sm" onClick={() => setFc(true)}><Ic id="flip" />{t("Kartoçkalar rejimi")}</button></div>
      <div className="group">{gl.map((g, i) => <TermRow key={i} g={g} />)}</div>
    </>
  );
}

/* ---- Savollar ---- */
export function ReviewTab({ tp, ds }: { tp: TopicView; ds: BlockData[] }) {
  const { t } = useStore();
  return (
    <>
      {ds.map((d, i) => (
        <div key={i}>
          <BlockHead ds={ds} i={i} tp={tp} />
          <div className="section-h">{t("Nazorat savollari")}</div>
          <div className="group stagger">
            {(d.review || []).map((q, k) => (
              <div key={k} className="row" style={{ "--inset": "60px", "--i": k, cursor: "default" } as React.CSSProperties}>
                <div className="ic" style={{ background: "var(--fill)", color: "var(--label2)" }}>{k + 1}</div>
                <div className="grow"><div className="t">{t(q)}</div></div>
              </div>
            ))}
          </div>
          {d.selfwork && <><div className="section-h">{t("Mustaqil iş topşiriği")}</div><div className="card">{t(d.selfwork)}</div></>}
        </div>
      ))}
    </>
  );
}

/* ---- Maşq ---- */
export function PracticeTab({ tp, ds }: { tp: TopicView; ds: BlockData[] }) {
  const { app, t } = useStore();
  const nodes: React.ReactNode[] = [];
  tp.blocks.forEach((id, i) => {
    (app.blocks[id].interactive || []).forEach((w) => nodes.push(<Widget key={`${id}-${w}`} kind={w} />));
    const d = ds[i];
    if (d && d.cases && d.cases.length) nodes.push(<Widget key={`${id}-cases`} kind="cases" arg={d.cases} />);
  });
  if (!nodes.length) return <div className="empty">{t("Bu mavzuda maşq yöq.")}</div>;
  return <>{nodes}</>;
}
