"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/components/Store";
import { Ic, Ring } from "@/components/Icons";
import { DirSeg } from "@/components/Parts";
import { grade } from "@/lib/uz";

export default function Tests() {
  const { app, dir, topics, getScore, t } = useStore();
  return (
    <div>
      <div className="large-title">{t("Testlar")}</div>
      <DirSeg />
      <div className="card c-indigo" style={{ marginTop: 12 }}>
        <h3><Ic id="shuffle" />{t("Yakuniy test")}</h3>
        <p className="muted">“{t(app.directions[dir].name)}” {t("yönalişining barça mavzularidan tasodifiy 30 ta savol. Natija profilingizda saqlanadi.")}</p>
        <div className="btn-row"><Link className="btn" href="/final/">{t("Boşlaş")}</Link></div>
      </div>
      <div className="section-h">{t("Mavzular böyiça")}</div>
      <div className="group">
        <div className="sec-grid stagger">
          {topics.map((tp, i) => {
            const s = getScore(tp);
            return (
              <Link key={dir + tp.n} className={`row c-${tp.color}`} href={`/t/${tp.n}/?tab=test`} style={{ "--i": i } as React.CSSProperties}>
                <div className="ic">{tp.n}</div>
                <div className="grow"><div className="t">{t(tp.title)}</div></div>
                {s != null ? <Ring p={s} color={grade(s)[1]} sm /> : <span className="val">—</span>}
                <Ic id="chev" cls="chev" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
