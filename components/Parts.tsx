"use client";

import React, { useEffect, useRef, useState } from "react";
import { useStore } from "@/components/Store";
import { Ic, Ring } from "@/components/Icons";
import { TestQ, Gloss } from "@/lib/types";
import { grade, shuffle } from "@/lib/uz";
import { WIDGETS, casesWidget } from "@/lib/widgets";

export function DirSeg({ big }: { big?: boolean }) {
  const { app, dir, setDir, t } = useStore();
  if (Object.keys(app.directions).length < 2) return null;
  return (
    <div className={`seg ${big ? "big" : ""}`} role="group" aria-label={t("Yönaliş")}>
      {Object.keys(app.directions).map((k) => (
        <button key={k} aria-pressed={k === dir} onClick={() => setDir(k)}>{t(app.directions[k].name)}</button>
      ))}
    </div>
  );
}

export const Stat = ({ v, l, c }: { v: React.ReactNode; l: string; c?: string }) => {
  const { t } = useStore();
  return <div className={`stat ${c || ""}`}><b>{v}</b><span>{t(l)}</span></div>;
};

/* ---------------- Test (viktorina) ---------------- */
export function prepQs(list: TestQ[], limit?: number) {
  const qs = shuffle(list).slice(0, limit || list.length);
  return qs.map((q) => {
    const order = shuffle(q.o.map((_, i) => i));
    return { q: q.q, o: order.map((i) => q.o[i]), a: order.indexOf(q.a), e: q.e || "" };
  });
}
type PQ = ReturnType<typeof prepQs>[number];

export function Quiz({ make, onDone }: { make: () => PQ[]; onDone?: (p: number) => void }) {
  const { t, exWrong, exRight } = useStore();
  const [qs, setQs] = useState<PQ[]>(() => make());
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const [wrong, setWrong] = useState<PQ[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [round, setRound] = useState(0);

  if (!qs.length) return <div className="empty">{t("Savollar topilmadi.")}</div>;

  if (i >= qs.length) {
    const p = Math.round((right / qs.length) * 100);
    const g = grade(p);
    return <Result p={p} g={g} right={right} total={qs.length} wrong={wrong} onDone={onDone}
      again={() => { setQs(make()); setI(0); setRight(0); setWrong([]); setPicked(null); setRound((x) => x + 1); }} key={round} />;
  }
  const q = qs[i];
  const pick = (k: number) => {
    if (picked !== null) return;
    setPicked(k);
    if (k === q.a) setRight((r) => r + 1); else setWrong((w) => [...w, q]);
  };
  const ok = picked === q.a;
  return (
    <div key={i} className="q-wrap">
      <div className="q-meta"><span>{t("Savol")} {i + 1} / {qs.length}</span><span>{t("Töğri:")} {right}</span></div>
      <div className="q-progress"><i style={{ width: `${(i / qs.length) * 100}%` }} /></div>
      <div className="q-text">{t(q.q)}</div>
      <div className="group">
        {q.o.map((o, k) => (
          <button key={k} className={`opt ${picked !== null ? (k === q.a ? "ok" : k === picked ? "bad" : "") : ""}`} disabled={picked !== null} onClick={() => pick(k)}>
            <span className="let">{"ABCD"[k]}</span><span>{t(o)}</span>
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className="q-fb">
          {!ok && exWrong && (
            <div className="explain bad"><b>✕ {t("Notöğri. Töğri javob:")} {"ABCD"[q.a]} — {t(q.o[q.a])}</b>{q.e && <div style={{ marginTop: 5 }}>{t(q.e)}</div>}</div>
          )}
          {ok && exRight && q.e && <div className="explain good"><b>✓ {t("Töğri!")}</b><div style={{ marginTop: 4 }}>{t(q.e)}</div></div>}
          <div className="btn-row"><button className="btn" onClick={() => { setI(i + 1); setPicked(null); }}>{t(i + 1 < qs.length ? "Keyingi savol" : "Natijani köriş")}</button></div>
        </div>
      )}
    </div>
  );
}

function Result({ p, g, right, total, wrong, again, onDone }: { p: number; g: [string, string]; right: number; total: number; wrong: PQ[]; again: () => void; onDone?: (p: number) => void }) {
  const { t } = useStore();
  const done = useRef(false);
  useEffect(() => { if (!done.current) { done.current = true; onDone?.(p); } }, [p, onDone]);
  return (
    <>
      <div className={`card result c-${g[1]}`}>
        <Ring p={p} />
        <h2>{t(g[0])}</h2>
        <p>{right} / {total} {t("ta töğri javob")}</p>
        <div className="btn-row"><button className="btn" onClick={again}>{t("Qayta topşiriş")}</button></div>
      </div>
      {wrong.length > 0 && (
        <>
          <div className="section-h">{t("Xatolar ustida işlaş")}</div>
          <div className="group">
            {wrong.map((q, k) => (
              <div key={k} className="row" style={{ "--inset": "16px", cursor: "default" } as React.CSSProperties}>
                <div className="grow">
                  <div className="t">{t(q.q)}</div>
                  <div className="s" style={{ color: "var(--green)" }}><b>✓ {t(q.o[q.a])}</b></div>
                  {q.e && <div className="s" style={{ color: "var(--label2)", marginTop: 4 }}>{t(q.e)}</div>}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}

/* ---------------- Kartoçkalar ---------------- */
export function Flashcards({ list, back }: { list: Gloss[]; back: () => void }) {
  const { t } = useStore();
  const [arr] = useState(() => shuffle(list));
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  if (!arr.length) return <div className="empty">{t("Kartoçkalar topilmadi.")}</div>;
  const g = arr[i];
  const go = (n: number) => { setFlip(false); setI(n); };
  return (
    <div>
      <div className="q-meta"><span>{t("Kartoçka")} {i + 1} / {arr.length}</span><span>{t("Ağdariş uçun bosing")}</span></div>
      <div className={`flash ${flip ? "flipped" : ""}`} onClick={() => setFlip(!flip)}>
        <div className="flash-in">
          <div className="flash-face front">{t(g.t)}<small>{t("Taʼrifini eslang…")}</small></div>
          <div className="flash-face back">{t(g.d)}</div>
        </div>
      </div>
      <div className="btn-row">
        <button className="btn gray" disabled={!i} onClick={() => go(i - 1)}>← {t("Oldingi")}</button>
        <button className="btn" onClick={() => (i + 1 < arr.length ? go(i + 1) : back())}>{t(i + 1 < arr.length ? "Keyingi →" : "Tugatiş")}</button>
      </div>
      <div className="btn-row"><button className="btn tinted" onClick={back}>{t("Röyxatga qaytiş")}</button></div>
    </div>
  );
}

export function TermRow({ g }: { g: Gloss }) {
  const { t } = useStore();
  return (
    <div className="row term" style={{ "--inset": "16px", cursor: "default" } as React.CSSProperties}>
      <div className="grow">
        <b>{t(g.t)}{g.l && <span className="muted" style={{ fontWeight: 400 }}> ({t(g.l)})</span>}</b>
        <span>{t(g.d)}</span>
        {g.src && <small className="src">{t(g.src)}</small>}
      </div>
    </div>
  );
}

/* ---------------- Vidjetlar (asl DOM kodidan) ---------------- */
export function Widget({ kind, arg }: { kind: string; arg?: unknown }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    const fn = kind === "cases" ? casesWidget : (WIDGETS as Record<string, (e: HTMLElement, a?: unknown) => void>)[kind];
    if (el && fn) { el.innerHTML = ""; fn(el, arg); }
  }, [kind, arg]);
  return <div ref={ref} className="widget-box" />;
}

export { Ic };
