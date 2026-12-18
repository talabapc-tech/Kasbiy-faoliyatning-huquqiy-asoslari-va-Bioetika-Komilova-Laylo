import { useEffect, useState } from "react";
import { BlockData } from "@/lib/types";

const cache: Record<string, Promise<BlockData | null>> = {};

export function loadBlock(id: string): Promise<BlockData | null> {
  if (!cache[id]) {
    cache[id] = fetch(`/data/${id}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<BlockData>) : null))
      .catch(() => null);
  }
  return cache[id];
}
export const loadMany = (ids: string[]) => Promise.all(ids.map(loadBlock));
export const posterSrc = (f: string) => `/plakatlar/${f}.jpg`;

/** Bloklarni yuklaydi; null — yuklanmoqda */
export function useBlocks(ids: string[]): (BlockData | null)[] | null {
  const key = ids.join("+");
  const [ds, setDs] = useState<(BlockData | null)[] | null>(null);
  useEffect(() => {
    let live = true;
    setDs(null);
    loadMany(key ? key.split("+") : []).then((r) => { if (live) setDs(r); });
    return () => { live = false; };
  }, [key]);
  return ds;
}
