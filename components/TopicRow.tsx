"use client";

import React from "react";
import Link from "next/link";
import { useStore } from "@/components/Store";
import { Ic } from "@/components/Icons";
import { TopicView } from "@/lib/types";

export function TopicRow({ tp, i, href }: { tp: TopicView; i?: number; href?: string }) {
  const { isRead, t } = useStore();
  const done = isRead(tp);
  return (
    <Link className={`row c-${tp.color}`} href={href || `/t/${tp.n}/`} style={{ "--i": i || 0 } as React.CSSProperties}>
      <div className="ic">{tp.n}</div>
      <div className="grow">
        <div className="t">{t(tp.title)}</div>
        <div className="s">
          <span className={`tag ${tp.type.toLowerCase()}`}>{t(tp.type)}</span>2 {t("soat")}
          {tp.posters.length ? ` · ${tp.posters.length} ${t("plakat")}` : ""}
        </div>
      </div>
      {done ? <span className="done-dot"><Ic id="check" /></span> : <Ic id="chev" cls="chev" />}
    </Link>
  );
}
