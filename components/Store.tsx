"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AppData, TopicView, topicsOf } from "@/lib/types";
import { toOldUz } from "@/lib/uz";
import { PROJECT } from "@/lib/project";

type Alpha = "new" | "old";
type Theme = "auto" | "light" | "dark";
type Fs = "sm" | "md" | "lg" | "xl";

interface Ctx {
  app: AppData;
  ready: boolean;
  dir: string;
  setDir: (d: string) => void;
  topics: TopicView[];
  read: Record<string, 1>;
  isRead: (t: TopicView) => boolean;
  setRead: (t: TopicView, v: boolean) => void;
  score: Record<string, number>;
  getScore: (t: TopicView) => number | undefined;
  setScore: (t: TopicView, p: number) => void;
  final: Record<string, number>;
  setFinal: (p: number) => void;
  alpha: Alpha;
  setAlpha: (a: Alpha) => void;
  theme: Theme;
  setTheme: (t: Theme) => void;
  fs: Fs;
  setFs: (f: Fs) => void;
  exWrong: boolean;
  exRight: boolean;
  setEx: (k: "exWrong" | "exRight", v: boolean) => void;
  t: (s: string) => string;
  resetResults: () => void;
  importResults: (d: { read?: Record<string, 1>; score?: Record<string, number>; final?: Record<string, number> }) => void;
  sheet: React.ReactNode | null;
  openSheet: (n: React.ReactNode) => void;
  closeSheet: () => void;
  viewer: { src: string; title: string } | null;
  openViewer: (src: string, title: string) => void;
  closeViewer: () => void;
}

const C = createContext<Ctx>(null as unknown as Ctx);
export const useStore = () => useContext(C);

const FS_MAP: Record<Fs, number> = { sm: 0.9, md: 1, lg: 1.12, xl: 1.24 };
const LS = PROJECT.ls;

function load<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(LS + k);
    return v == null ? d : (JSON.parse(v) as T);
  } catch {
    return d;
  }
}
function save(k: string, v: unknown) {
  try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch {}
}

export function StoreProvider({ app, children }: { app: AppData; children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [dir, setDirS] = useState<string>(PROJECT.defaultDir);
  const [read, setReadS] = useState<Record<string, 1>>({});
  const [score, setScoreS] = useState<Record<string, number>>({});
  const [final, setFinalS] = useState<Record<string, number>>({});
  const [alpha, setAlphaS] = useState<Alpha>("new");
  const [theme, setThemeS] = useState<Theme>("auto");
  const [fs, setFsS] = useState<Fs>("md");
  const [exWrong, setExW] = useState(true);
  const [exRight, setExR] = useState(false);
  const [sheet, setSheet] = useState<React.ReactNode | null>(null);
  const [viewer, setViewer] = useState<{ src: string; title: string } | null>(null);

  useEffect(() => {
    const d = load("dir", PROJECT.defaultDir);
    setDirS(app.directions[d] ? d : PROJECT.defaultDir);
    setReadS(load("read", {}));
    setScoreS(load("score", {}));
    setFinalS(load("final", {}));
    setAlphaS(load("alpha", "new"));
    setThemeS(load("theme", "auto"));
    setFsS(load("fs", "md"));
    setExW(load("exWrong", true));
    setExR(load("exRight", false));
    setReady(true);
  }, [app]);

  useEffect(() => { document.documentElement.setAttribute("data-theme", theme); }, [theme]);
  useEffect(() => { document.documentElement.style.setProperty("--fs", String(FS_MAP[fs] || 1)); }, [fs]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setSheet(null); setViewer(null); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => { document.body.style.overflow = viewer ? "hidden" : ""; }, [viewer]);

  const topics = useMemo(() => topicsOf(app, dir), [app, dir]);
  const scoreKey = (t: TopicView) => dir + ":" + t.blocks.join("+");

  const value: Ctx = {
    app, ready, dir, topics, read, score, final, alpha, theme, fs, exWrong, exRight, sheet, viewer,
    setDir: (d) => { setDirS(d); save("dir", d); },
    isRead: (t) => t.blocks.every((id) => read[id]),
    setRead: (t, v) => {
      const r = { ...read };
      t.blocks.forEach((id) => { if (v) r[id] = 1; else delete r[id]; });
      setReadS(r); save("read", r);
    },
    getScore: (t) => score[scoreKey(t)],
    setScore: (t, p) => {
      const k = scoreKey(t);
      if (score[k] == null || p > score[k]) { const s = { ...score, [k]: p }; setScoreS(s); save("score", s); }
    },
    setFinal: (p) => {
      if (final[dir] == null || p > final[dir]) { const f = { ...final, [dir]: p }; setFinalS(f); save("final", f); }
    },
    setAlpha: (a) => { setAlphaS(a); save("alpha", a); },
    setTheme: (x) => { setThemeS(x); save("theme", x); },
    setFs: (f) => { setFsS(f); save("fs", f); },
    setEx: (k, v) => { if (k === "exWrong") setExW(v); else setExR(v); save(k, v); },
    t: (s) => (alpha === "old" ? toOldUz(s) : s),
    resetResults: () => { setReadS({}); setScoreS({}); setFinalS({}); save("read", {}); save("score", {}); save("final", {}); },
    importResults: (d) => {
      if (d.read) { setReadS(d.read); save("read", d.read); }
      if (d.score) { setScoreS(d.score); save("score", d.score); }
      if (d.final) { setFinalS(d.final); save("final", d.final); }
    },
    openSheet: setSheet,
    closeSheet: useCallback(() => setSheet(null), []),
    openViewer: (src, title) => setViewer({ src, title }),
    closeViewer: useCallback(() => setViewer(null), []),
  };

  return <C.Provider value={value}>{children}</C.Provider>;
}
