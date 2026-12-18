"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/components/Store";
import { Ic } from "@/components/Icons";
import { BlockData, TopicView } from "@/lib/types";
import { useBlocks } from "@/lib/blocks";
import { LectureTab, PostersTab, TestTab, GlossaryTab, ReviewTab, PracticeTab } from "@/components/TopicTabs";

const TABS: [string, string][] = [["lec", "Maʼruza"], ["pos", "Plakat"], ["test", "Test"], ["glo", "Luğat"], ["rev", "Savol"], ["prac", "Maşq"]];

function PagerRow({ tp, label }: { tp: TopicView; label: string }) {
  const { t } = useStore();
  return (
    <Link className={`row c-${tp.color}`} href={`/t/${tp.n}/`}>
      <div className="ic">{tp.n}</div>
      <div className="grow"><div className="s" style={{ margin: 0 }}>{t(label)}</div><div className="t">{t(tp.title)}</div></div>
      <Ic id="chev" cls="chev" />
    </Link>
  );
}

export default function TopicClient({ n }: { n: number }) {
  const { topics, app, t, ready } = useStore();
  const router = useRouter();
  const tp = topics[n - 1];
  const [tab, setTab] = useState("lec");
  const ds = useBlocks(tp ? tp.blocks : []);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("tab");
    if (q) setTab(q);
  }, []);
  useEffect(() => { if (ready && !tp) router.replace("/"); }, [ready, tp, router]);

  if (!tp) return <div className="spinner" />;

  const list = (ds || []).filter((x): x is BlockData => !!x);
  const hasPrac = tp.blocks.some((id) => (app.blocks[id].interactive || []).length);
  const hasCases = list.some((x) => x && x.cases && x.cases.length);
  const tabs = TABS.filter((x) => x[0] !== "prac" || hasPrac || hasCases);
  const cur = tabs.some((x) => x[0] === tab) ? tab : "lec";

  const pick = (name: string) => {
    setTab(name);
    window.history.replaceState(null, "", `/t/${n}/?tab=${name}`);
    const sticky = document.querySelector<HTMLElement>(".seg-sticky");
    if (sticky) { const top = sticky.offsetTop - 44; if (window.scrollY > top) window.scrollTo({ top, behavior: "smooth" }); }
  };

  return (
    <div className={`c-${tp.color}`}>
      <div className="title-block">
        <div className="code">{n}-{t("mavzu")} · <span className={`tag ${tp.type.toLowerCase()}`}>{t(tp.type)}</span> · 2 {t("soat")}</div>
        <h1>{t(tp.title)}</h1>
      </div>
      <div className="seg-sticky">
        <div className="seg">
          {ds && tabs.map((x) => (
            <button key={x[0]} aria-pressed={x[0] === cur} onClick={() => pick(x[0])}>{t(x[1])}</button>
          ))}
        </div>
      </div>
      <div key={cur} className="tab-pane">
        {!ds ? <div className="spinner" /> : !list.length ? (
          <div className="empty">{t("Mavzu materiallari hali yuklanmagan.")}</div>
        ) : cur === "lec" ? <LectureTab tp={tp} ds={list} toTest={() => pick("test")} />
          : cur === "pos" ? <PostersTab tp={tp} />
          : cur === "test" ? <TestTab tp={tp} ds={list} />
          : cur === "glo" ? <GlossaryTab ds={list} />
          : cur === "rev" ? <ReviewTab tp={tp} ds={list} />
          : <PracticeTab tp={tp} ds={list} />}
      </div>
      <div className="section-h">{t("Boşqa mavzular")}</div>
      <div className="group">
        {n > 1 && <PagerRow tp={topics[n - 2]} label="Oldingi" />}
        {n < topics.length && <PagerRow tp={topics[n]} label="Keyingi" />}
      </div>
    </div>
  );
}
