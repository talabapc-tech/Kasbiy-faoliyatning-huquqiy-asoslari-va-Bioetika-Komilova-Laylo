"use client";

import React from "react";
import { useStore } from "@/components/Store";
import { Quiz, prepQs } from "@/components/Parts";
import { useBlocks } from "@/lib/blocks";
import { BlockData } from "@/lib/types";
import { uniq } from "@/lib/uz";

export default function Final() {
  const { app, dir, topics, t, setFinal } = useStore();
  const ids = uniq(topics.flatMap((x) => x.blocks));
  const ds = useBlocks(ids);
  const all = (ds || []).filter((x): x is BlockData => !!x).flatMap((d) => d.tests || []);
  return (
    <div>
      <div className="title-block c-indigo"><div className="code">{t(app.directions[dir].name)}</div><h1>{t("Yakuniy test")}</h1></div>
      {!ds ? <div className="spinner" /> : !all.length ? <div className="empty">{t("Savollar topilmadi.")}</div> : (
        <Quiz make={() => prepQs(all, 30)} onDone={(p) => setFinal(p)} />
      )}
    </div>
  );
}
