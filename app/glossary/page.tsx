"use client";

import React, { useMemo, useState } from "react";
import { useStore } from "@/components/Store";
import { Ic } from "@/components/Icons";
import { DirSeg, Flashcards, TermRow } from "@/components/Parts";
import { useBlocks } from "@/lib/blocks";
import { Gloss } from "@/lib/types";
import { uniq, uzBare, uzCmp, uzNorm } from "@/lib/uz";

export default function GlossaryPage() {
  const { topics, t } = useStore();
  const ids = uniq(topics.flatMap((x) => x.blocks));
  const ds = useBlocks(ids);
  const [q, setQ] = useState("");
  const [fc, setFc] = useState(false);

  const list = useMemo(() => {
    if (!ds) return [];
    const byId: Record<string, NonNullable<(typeof ds)[number]>> = {};
    ids.forEach((id, i) => { const d = ds[i]; if (d) byId[id] = d; });
    const seen: Record<string, 1> = {};
    const out: Gloss[] = [];
    topics.forEach((tp) => tp.blocks.forEach((id) => {
      (byId[id]?.glossary || []).forEach((g) => {
        const k = g.t.toLowerCase();
        if (!seen[k]) { seen[k] = 1; out.push({ t: g.t, d: g.d, l: g.l, src: `${tp.n}-mavzu` }); }
      });
    }));
    return out.sort(uzCmp);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ds, topics]);

  const raw = q.trim().toLowerCase(), norm = uzNorm(raw);
  const f = list.filter((g) => {
    if (!raw) return true;
    const hay = (g.t + " " + (g.l || "") + " " + g.d).toLowerCase();
    return hay.includes(raw) || uzNorm(hay).includes(norm);
  });

  const groups: { L: string; items: Gloss[] }[] = [];
  f.forEach((g) => {
    const l = uzBare(g.t).charAt(0).toUpperCase();
    const last = groups[groups.length - 1];
    if (last && last.L === l) last.items.push(g); else groups.push({ L: l, items: [g] });
  });

  return (
    <div>
      <div className="large-title">{t("Luğat")}</div>
      <DirSeg />
      <div style={{ height: 10 }} />
      {!ds ? <div className="spinner" /> : fc ? <Flashcards list={list} back={() => setFc(false)} /> : (
        <>
          <label className="search"><Ic id="search" /><input type="search" placeholder={t("Atamani qidiriş")} autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} /></label>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "0 4px 4px" }}>
            <span className="muted" style={{ fontSize: 13 }}>{f.length} {t("ta atama")}</span>
            <button className="btn tinted sm" onClick={() => setFc(true)}><Ic id="flip" />{t("Kartoçkalar")}</button>
          </div>
          {groups.length ? groups.map((g) => (
            <div key={g.L}>
              <div className="letter">{g.L}</div>
              <div className="group">{g.items.map((x, i) => <TermRow key={i} g={x} />)}</div>
            </div>
          )) : <div className="empty">{t("Heç narsa topilmadi.")}</div>}
        </>
      )}
    </div>
  );
}
