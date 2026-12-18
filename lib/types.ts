export interface Direction {
  name: string;
  code: string;
  groups?: string;
  hours: { jami: number; nazariy: number; amaliy: number; mustaqil: number };
  /** [sarlavha, "N" | "A", [blok id lar]] */
  topics: [string, "N" | "A", string[]][];
}

export interface BlockMeta {
  short: string;
  color: string;
  posters?: [string, string][];
  interactive?: string[];
}

export interface ModuleInfo {
  title: string;
  short?: string;
  author: string;
  org: string;
  region: string;
  year: string;
  semester?: string;
  [k: string]: unknown;
}

export interface AppData {
  module: ModuleInfo;
  blocks: Record<string, BlockMeta>;
  directions: Record<string, Direction>;
}

export interface TestQ { q: string; o: string[]; a: number; e?: string }
export interface Gloss { t: string; d: string; l?: string; src?: string }
export interface CaseQ { title: string; situation: string; question: string; options: string[]; best: number; explain: string }

export interface BlockData {
  title: string;
  goal?: string;
  plan?: string[];
  know?: string[];
  keywords?: string[];
  lecture?: { h: string; html: string }[];
  tests?: TestQ[];
  review?: string[];
  glossary?: Gloss[];
  cases?: CaseQ[];
  selfwork?: string;
}

export interface TopicView {
  n: number;
  title: string;
  type: "Amaliy" | "Nazariy";
  blocks: string[];
  color: string;
  short: string;
  posters: [string, string][];
}

export function topicsOf(app: AppData, dir: string): TopicView[] {
  const d = app.directions[dir];
  return d.topics.map((t, i) => {
    const ids = t[2];
    const posters: [string, string][] = [];
    ids.forEach((id) => (app.blocks[id].posters || []).forEach((p) => { if (!posters.some((q) => q[0] === p[0])) posters.push(p); }));
    return {
      n: i + 1,
      title: t[0],
      type: t[1] === "A" ? "Amaliy" : "Nazariy",
      blocks: ids,
      color: app.blocks[ids[0]].color,
      short: ids.map((id) => app.blocks[id].short).join(" · "),
      posters,
    };
  });
}
