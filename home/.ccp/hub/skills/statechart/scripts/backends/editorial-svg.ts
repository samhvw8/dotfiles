export type EditorialTone = "default" | "muted" | "focal" | "warn" | "link" | "closed";

export type EditorialPhaseColor =
  | "blue"
  | "teal"
  | "tan"
  | "purple"
  | "yellow"
  | "orange"
  | "pink";

export type EditorialNode = {
  id: string;
  label: string;
  sublabel?: string;
  sublabelLines?: string[];
  tag?: string;
  badges?: string[];
  tone?: EditorialTone;
  phaseColor?: EditorialPhaseColor;
  dashed?: boolean;
  dotted?: boolean;
  start?: boolean;
  end?: boolean;
  zone?: string;
  rules?: string[];
  detail?: string;
};

export type EditorialEdge = {
  id?: string;
  from: string;
  to: string;
  label?: string;
  badges?: string[];
  tone?: EditorialTone;
  dashed?: boolean;
  dotted?: boolean;
  thick?: boolean;
  rules?: string[];
};

export type EditorialLegendItem = {
  label: string;
  tone: EditorialTone;
  kind?: "swatch" | "start" | "edge";
  phaseColor?: EditorialPhaseColor;
  dashed?: boolean;
  dotted?: boolean;
  thick?: boolean;
};

export type EditorialSection = {
  id: string;
  title?: string;
  subtitle?: string;
  direction: "LR" | "TD";
  nodes: EditorialNode[];
  edges: EditorialEdge[];
  legend: EditorialLegendItem[];
};

export type EditorialMetric = {
  label: string;
  value: string;
  note?: string;
  focal?: boolean;
};

export type EditorialCard = {
  id?: string;
  title: string;
  tone?: EditorialTone;
  summary: string;
  steps?: string[];
  note?: string;
  ruleName?: string;
};

export type EditorialLedgerEntry = {
  index: string;
  title: string;
  tone?: EditorialTone;
  kind?: string;
  statement?: string;
  given?: string[];
  uses?: string[];
  tactics?: string[];
  note?: string;
};

export type EditorialPage = {
  title: string;
  eyebrow: string;
  subtitle: string;
  metrics: EditorialMetric[];
  sections: EditorialSection[];
  cardsHeading?: string;
  cardsMeta?: string;
  cards?: EditorialCard[];
  ledgerHeading?: string;
  ledgerMeta?: string;
  ledger?: EditorialLedgerEntry[];
  notesHeading?: string;
  notes?: string[];
  transitionsHeading?: string;
  footerLeft: string;
  footerRight: string;
};

type Rect = { x: number; y: number; w: number; h: number };
type Seg = { x1: number; y1: number; x2: number; y2: number };
type Side = "left" | "right" | "top" | "bottom";

type LayoutNode = EditorialNode & {
  titleLines: string[];
  subLines: string[];
  rank: number;
  order: number;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
};

type EdgeKind =
  | "self"
  | "sameRankAdjacent"
  | "sameRankNonAdjacent"
  | "adjacent"
  | "bus";

type ClassEdge = {
  idx: number;
  edge: EditorialEdge;
  u: LayoutNode;
  v: LayoutNode;
  kind: EdgeKind;
  shortLabel?: string;
  pillW: number;
  pillH: number;
  busSide?: Side;
  busTrack?: number;
  gutterIdx?: number;
  sameRankOffset?: number;
  pairOrder?: number;
};

type EdgeRoute = {
  ce: ClassEdge;
  edge: EditorialEdge;
  shortLabel?: string;
  pts: { x: number; y: number }[];
  pathD: string;
  segments: Seg[];
  labelBox?: {
    x: number;
    y: number;
    w: number;
    h: number;
    tx: number;
    ty: number;
    bg: string;
  };
};

type PaletteEntry = {
  fill: string;
  stroke: string;
  text: string;
  accent: string;
  subText: string;
  tagStroke: string;
  cssClass: string;
};

const TONES: Record<EditorialTone, PaletteEntry> = {
  default: {
    fill: "#ffffff",
    stroke: "#475569",
    text: "#0f172a",
    accent: "#64748b",
    subText: "#475569",
    tagStroke: "rgba(51,65,85,0.32)",
    cssClass: "tone-default",
  },
  muted: {
    fill: "#f8fafc",
    stroke: "#64748b",
    text: "#0f172a",
    accent: "#94a3b8",
    subText: "#475569",
    tagStroke: "rgba(71,85,105,0.35)",
    cssClass: "tone-muted",
  },
  focal: {
    fill: "#fef2f2",
    stroke: "#dc2626",
    text: "#b91c1c",
    accent: "#dc2626",
    subText: "#b91c1c",
    tagStroke: "rgba(220,38,38,0.45)",
    cssClass: "tone-focal",
  },
  warn: {
    fill: "#fffbeb",
    stroke: "#d97706",
    text: "#b45309",
    accent: "#d97706",
    subText: "#b45309",
    tagStroke: "rgba(217,119,6,0.45)",
    cssClass: "tone-warn",
  },
  link: {
    fill: "#eff6ff",
    stroke: "#2563eb",
    text: "#1d4ed8",
    accent: "#2563eb",
    subText: "#1d4ed8",
    tagStroke: "rgba(37,99,235,0.45)",
    cssClass: "tone-link",
  },
  closed: {
    fill: "#ecfdf5",
    stroke: "#059669",
    text: "#047857",
    accent: "#059669",
    subText: "#047857",
    tagStroke: "rgba(5,150,105,0.45)",
    cssClass: "tone-closed",
  },
};

export const PHASE_PALETTE: Record<EditorialPhaseColor, PaletteEntry> = {
  tan: {
    fill: "#fdfaf5",
    stroke: "#b08968",
    text: "#0f172a",
    accent: "#b08968",
    subText: "#8b5e3c",
    tagStroke: "rgba(176,137,104,0.48)",
    cssClass: "phase-tan",
  },
  blue: {
    fill: "#f3f8ff",
    stroke: "#3b82f6",
    text: "#0f172a",
    accent: "#3b82f6",
    subText: "#1d4ed8",
    tagStroke: "rgba(59,130,246,0.45)",
    cssClass: "phase-blue",
  },
  teal: {
    fill: "#f0fdf9",
    stroke: "#0f766e",
    text: "#0f172a",
    accent: "#0f766e",
    subText: "#0f766e",
    tagStroke: "rgba(15,118,110,0.45)",
    cssClass: "phase-teal",
  },
  purple: {
    fill: "#f7f5ff",
    stroke: "#7c3aed",
    text: "#0f172a",
    accent: "#7c3aed",
    subText: "#6d28d9",
    tagStroke: "rgba(124,58,237,0.45)",
    cssClass: "phase-purple",
  },
  yellow: {
    fill: "#fefce8",
    stroke: "#ca8a04",
    text: "#0f172a",
    accent: "#ca8a04",
    subText: "#854d0e",
    tagStroke: "rgba(202,138,4,0.45)",
    cssClass: "phase-yellow",
  },
  orange: {
    fill: "#fff7ed",
    stroke: "#ea580c",
    text: "#0f172a",
    accent: "#ea580c",
    subText: "#c2410c",
    tagStroke: "rgba(234,88,12,0.45)",
    cssClass: "phase-orange",
  },
  pink: {
    fill: "#fdf2f8",
    stroke: "#db2777",
    text: "#0f172a",
    accent: "#db2777",
    subText: "#be185d",
    tagStroke: "rgba(219,39,119,0.45)",
    cssClass: "phase-pink",
  },
};

const FONT_SANS = "'Inter', 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const FONT_MONO = "'JetBrains Mono', 'Geist Mono', ui-monospace, Menlo, monospace";

const ceil4 = (n: number) => Math.ceil(n / 4) * 4;
const round4 = (n: number) => Math.round(n / 4) * 4;

export function escXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function charAdvance(ch: string, mono: boolean): number {
  const cp = ch.codePointAt(0) ?? 0;
  if (
    cp >= 0x1100 &&
    (cp <= 0x11ff ||
      (cp >= 0x2e80 && cp <= 0x9fff) ||
      (cp >= 0xac00 && cp <= 0xd7af) ||
      (cp >= 0xf900 && cp <= 0xfaff) ||
      cp >= 0x1f300)
  ) {
    return 1.0;
  }
  if (mono) return 0.62;
  if ("ilIjtfr.,:;!|'\" ".includes(ch)) return 0.36;
  if ("mwMWGOQ@#%&".includes(ch)) return 0.78;
  return 0.56;
}

function textWidth(text: string, fontSize: number, mono: boolean, letterSpacingEm = 0): number {
  let em = 0;
  let chars = 0;
  for (const ch of text) {
    em += charAdvance(ch, mono);
    chars++;
  }
  return em * fontSize + Math.max(0, chars - 1) * letterSpacingEm * fontSize;
}

function wrapText(text: string, maxChars: number, maxLines: number): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [""];
  const words = clean.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars || !cur) {
      cur = next;
    } else {
      lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) {
        const rest = words.slice(i).join(" ");
        cur = rest.length > maxChars ? `${rest.slice(0, Math.max(4, maxChars - 1))}…` : rest;
        break;
      }
    }
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    const last = lines[maxLines - 1];
    if (last.length > maxChars) lines[maxLines - 1] = `${last.slice(0, maxChars - 1)}…`;
  }
  return lines;
}

function formatEdgeLabel(raw: string | undefined, badges?: string[]): string | undefined {
  const clean = (raw ?? "").replace(/\s+/g, " ").trim();
  const prefix = badges?.length ? `${badges.join(",")} · ` : "";
  if (!clean && !prefix) return undefined;
  const maxBody = prefix ? Math.max(14, 30 - prefix.length) : 28;
  const body = clean
    ? clean.length > maxBody
      ? `${clean.slice(0, maxBody - 1)}…`
      : clean
    : "Step";
  return `${prefix}${body}`;
}

function rectsOverlap(a: Rect, b: Rect, pad = 0): boolean {
  return (
    a.x < b.x + b.w + pad &&
    a.x + a.w + pad > b.x &&
    a.y < b.y + b.h + pad &&
    a.y + a.h + pad > b.y
  );
}

function segIntersectsRect(s: Seg, r: Rect, pad = 2): boolean {
  const minX = Math.min(s.x1, s.x2);
  const maxX = Math.max(s.x1, s.x2);
  const minY = Math.min(s.y1, s.y2);
  const maxY = Math.max(s.y1, s.y2);
  return (
    maxX > r.x - pad &&
    minX < r.x + r.w + pad &&
    maxY > r.y - pad &&
    minY < r.y + r.h + pad
  );
}

function orthoPath(points: { x: number; y: number }[], radius = 10): string {
  const pts: { x: number; y: number }[] = [];
  for (const p of points) {
    const prev = pts.at(-1);
    if (prev && prev.x === p.x && prev.y === p.y) continue;
    if (pts.length >= 2) {
      const a = pts[pts.length - 2];
      const b = pts[pts.length - 1];
      if ((a.x === b.x && b.x === p.x) || (a.y === b.y && b.y === p.y)) {
        pts[pts.length - 1] = p;
        continue;
      }
    }
    pts.push(p);
  }
  if (pts.length < 2) return "";
  if (pts.length === 2) return `M ${pts[0].x} ${pts[0].y} L ${pts[1].x} ${pts[1].y}`;

  const d: string[] = [`M ${pts[0].x} ${pts[0].y}`];
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const cur = pts[i];
    const next = pts[i + 1];
    const dx1 = cur.x - prev.x;
    const dy1 = cur.y - prev.y;
    const dx2 = next.x - cur.x;
    const dy2 = next.y - cur.y;
    const len1 = Math.hypot(dx1, dy1);
    const len2 = Math.hypot(dx2, dy2);
    const r = Math.min(radius, Math.floor(len1 / 2), Math.floor(len2 / 2));
    if (r < 2) {
      d.push(`L ${cur.x} ${cur.y}`);
      continue;
    }
    const sx1 = Math.sign(dx1);
    const sy1 = Math.sign(dy1);
    const sx2 = Math.sign(dx2);
    const sy2 = Math.sign(dy2);
    const p1x = cur.x - sx1 * r;
    const p1y = cur.y - sy1 * r;
    const p2x = cur.x + sx2 * r;
    const p2y = cur.y + sy2 * r;
    d.push(`L ${p1x} ${p1y} Q ${cur.x} ${cur.y} ${p2x} ${p2y}`);
  }
  const last = pts[pts.length - 1];
  d.push(`L ${last.x} ${last.y}`);
  return d.join(" ");
}

function segmentsOf(points: { x: number; y: number }[]): Seg[] {
  const out: Seg[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (a.x !== b.x || a.y !== b.y) out.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y });
  }
  return out;
}

/** Merge duplicate same-direction edges with identical style (prismantis #647/#656). */
function mergeParallelEdges(edges: EditorialEdge[]): EditorialEdge[] {
  const groups = new Map<string, EditorialEdge>();
  const labelsByKey = new Map<string, string[]>();
  const ordered: string[] = [];

  for (const e of edges) {
    const key = [
      e.from,
      e.to,
      e.tone ?? "muted",
      e.dotted ? "1" : "0",
      e.dashed ? "1" : "0",
      e.thick ? "1" : "0",
    ].join("\0");

    const existing = groups.get(key);
    const lbl = (e.label ?? "").replace(/\s+/g, " ").trim();
    if (!existing) {
      ordered.push(key);
      groups.set(key, {
        ...e,
        badges: e.badges ? [...e.badges] : undefined,
        rules: e.rules ? [...e.rules] : undefined,
      });
      labelsByKey.set(key, lbl ? [lbl] : []);
    } else {
      const list = labelsByKey.get(key)!;
      if (lbl && !list.includes(lbl)) list.push(lbl);
      if (e.badges?.length) {
        const merged = new Set([...(existing.badges ?? []), ...e.badges]);
        existing.badges = [...merged].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
      }
      if (e.rules?.length) {
        existing.rules = [...new Set([...(existing.rules ?? []), ...e.rules])];
      }
    }
  }

  return ordered.map((k) => {
    const e = groups.get(k)!;
    const labels = labelsByKey.get(k)!;
    if (labels.length) e.label = labels.join(" / ");
    return e;
  });
}

/**
 * Sugiyama cycle-breaking (DFS feedback-arc removal) + longest-path DAG layering.
 * Keeps forward chains uncollapsed and sinks pushed cleanly to the terminal rank.
 */
function assignRanks(
  nodes: EditorialNode[],
  edges: EditorialEdge[],
  direction: "LR" | "TD",
): Map<string, number> {
  const rank = new Map<string, number>();
  if (!nodes.length) return rank;

  const nodeIdx = new Map<string, number>();
  const adj = new Map<string, string[]>();
  const indeg = new Map<string, number>();
  const outdeg = new Map<string, number>();

  nodes.forEach((n, i) => {
    nodeIdx.set(n.id, i);
    adj.set(n.id, []);
    indeg.set(n.id, 0);
    outdeg.set(n.id, 0);
  });

  for (const e of edges) {
    if (e.from === e.to || !adj.has(e.from) || !adj.has(e.to)) continue;
    adj.get(e.from)!.push(e.to);
    indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);
    outdeg.set(e.from, (outdeg.get(e.from) ?? 0) + 1);
  }

  const isSink = (id: string) => (outdeg.get(id) ?? 0) === 0;
  const feedsSink = new Set<string>();
  for (const [u, vs] of adj) {
    if (vs.some((v) => isSink(v))) feedsSink.add(u);
  }

  const roots = nodes.filter((n) => n.start).map((n) => n.id);
  const zeroIn = nodes.filter((n) => (indeg.get(n.id) ?? 0) === 0).map((n) => n.id);
  const rootSet = new Set<string>(roots.length ? roots : zeroIn.length ? zeroIn : [nodes[0].id]);

  // DFS to classify back-edges. From start/root nodes, explore non-sink-feeding paths
  // before sink-feeding hubs so pre-settlement steps stay in intermediate ranks;
  // from inner nodes, prefer higher out-degree hubs before leaves/dead-ends.
  const state = new Map<string, 0 | 1 | 2>();
  for (const n of nodes) state.set(n.id, 0);
  const backEdges = new Set<string>();

  const dfs = (u: string) => {
    state.set(u, 1);
    const fromRoot = rootSet.has(u);
    const neighbors = [...(adj.get(u) ?? [])].sort((a, b) => {
      const sa = isSink(a) ? 2 : fromRoot && feedsSink.has(a) ? 1 : 0;
      const sb = isSink(b) ? 2 : fromRoot && feedsSink.has(b) ? 1 : 0;
      if (sa !== sb) return sa - sb;
      if (!fromRoot) {
        const oa = outdeg.get(a) ?? 0;
        const ob = outdeg.get(b) ?? 0;
        if (oa !== ob) return ob - oa;
      }
      return (nodeIdx.get(a) ?? 0) - (nodeIdx.get(b) ?? 0);
    });

    for (const v of neighbors) {
      const st = state.get(v) ?? 0;
      if (st === 1) {
        backEdges.add(`${u}->${v}`);
      } else if (st === 0) {
        dfs(v);
      }
    }
    state.set(u, 2);
  };

  for (const r of rootSet) {
    if (state.get(r) === 0) dfs(r);
  }
  for (const n of nodes) {
    if (state.get(n.id) === 0) dfs(n.id);
  }

  // Build DAG forward adjacency (skipping self-loops and back-edges)
  const dagAdj = new Map<string, string[]>();
  const dagIndeg = new Map<string, number>();
  for (const n of nodes) {
    dagAdj.set(n.id, []);
    dagIndeg.set(n.id, 0);
  }
  const seenFwd = new Set<string>();
  for (const e of edges) {
    if (e.from === e.to || !dagAdj.has(e.from) || !dagAdj.has(e.to)) continue;
    const key = `${e.from}->${e.to}`;
    if (backEdges.has(key) || seenFwd.has(key)) continue;
    seenFwd.add(key);
    dagAdj.get(e.from)!.push(e.to);
    dagIndeg.set(e.to, (dagIndeg.get(e.to) ?? 0) + 1);
  }

  // Kahn topological longest-path layering
  const queue: string[] = [];
  for (const n of nodes) {
    if ((dagIndeg.get(n.id) ?? 0) === 0) {
      rank.set(n.id, 0);
      queue.push(n.id);
    }
  }
  for (let i = 0; i < queue.length; i++) {
    const u = queue[i];
    const ru = rank.get(u) ?? 0;
    for (const v of dagAdj.get(u) ?? []) {
      rank.set(v, Math.max(rank.get(v) ?? 0, ru + 1));
      const nextIn = (dagIndeg.get(v) ?? 1) - 1;
      dagIndeg.set(v, nextIn);
      if (nextIn === 0) queue.push(v);
    }
  }

  for (const n of nodes) {
    if (!rank.has(n.id)) rank.set(n.id, 0);
  }

  // In TD mode, push pure zero-outdegree leaf nodes at least 1 rank below their predecessors
  if (direction === "TD") {
    for (const n of nodes) {
      if (!rank.has(n.id)) rank.set(n.id, 0);
    }
  }
  return rank;
}

/** Crossing minimization: 6 alternating barycenter sweeps + adjacent-pair local sifting. */
function orderRanks(
  byRank: LayoutNode[][],
  edges: EditorialEdge[],
  zoneOrder: Map<string, number>,
): void {
  const maxRank = byRank.length - 1;
  const nodeById = new Map<string, LayoutNode>();
  const incident = new Map<string, string[]>();
  const outDeg = new Map<string, number>();

  for (const list of byRank) {
    for (const n of list) {
      nodeById.set(n.id, n);
      incident.set(n.id, []);
      outDeg.set(n.id, 0);
    }
  }
  for (const e of edges) {
    if (e.from === e.to || !nodeById.has(e.from) || !nodeById.has(e.to)) continue;
    incident.get(e.from)!.push(e.to);
    incident.get(e.to)!.push(e.from);
    outDeg.set(e.from, (outDeg.get(e.from) ?? 0) + 1);
  }

  const syncOrder = () => {
    for (const list of byRank) {
      list.forEach((n, i) => {
        n.order = i;
      });
    }
  };

  for (const list of byRank) {
    list.sort((a, b) => {
      const za = zoneOrder.get(a.zone ?? "") ?? 0;
      const zb = zoneOrder.get(b.zone ?? "") ?? 0;
      if (za !== zb) return za - zb;
      const sa = a.start ? 0 : 1;
      const sb = b.start ? 0 : 1;
      if (sa !== sb) return sa - sb;
      // Keep terminal sinks grouped together above continuing/loopback nodes on tie-breaks
      const sinkA = (outDeg.get(a.id) ?? 0) === 0 ? 0 : 1;
      const sinkB = (outDeg.get(b.id) ?? 0) === 0 ? 0 : 1;
      if (sinkA !== sinkB) return sinkA - sinkB;
      return (a.phaseColor ?? "").localeCompare(b.phaseColor ?? "");
    });
  }
  syncOrder();

  const barycenter = (n: LayoutNode, targetRank: number | "all") => {
    const peers = (incident.get(n.id) ?? []).filter((pid) => {
      const p = nodeById.get(pid);
      if (!p) return false;
      if (targetRank === "all") return p.rank !== n.rank;
      return p.rank === targetRank;
    });
    if (!peers.length) return n.order;
    return peers.reduce((s, pid) => s + nodeById.get(pid)!.order, 0) / peers.length;
  };

  for (let pass = 0; pass < 6; pass++) {
    if (pass % 2 === 0) {
      for (let r = 1; r <= maxRank; r++) {
        byRank[r].sort((a, b) => {
          const za = zoneOrder.get(a.zone ?? "") ?? 0;
          const zb = zoneOrder.get(b.zone ?? "") ?? 0;
          if (za !== zb) return za - zb;
          return barycenter(a, r - 1) - barycenter(b, r - 1) || a.order - b.order;
        });
        byRank[r].forEach((n, i) => {
          n.order = i;
        });
      }
    } else {
      for (let r = maxRank - 1; r >= 0; r--) {
        byRank[r].sort((a, b) => {
          const za = zoneOrder.get(a.zone ?? "") ?? 0;
          const zb = zoneOrder.get(b.zone ?? "") ?? 0;
          if (za !== zb) return za - zb;
          return barycenter(a, r + 1) - barycenter(b, r + 1) || a.order - b.order;
        });
        byRank[r].forEach((n, i) => {
          n.order = i;
        });
      }
    }
  }

  // Count crossings involving two nodes in the same rank against adjacent & nearby ranks
  const pairCrossings = (a: LayoutNode, b: LayoutNode): number => {
    let cross = 0;
    const aPeers = (incident.get(a.id) ?? [])
      .map((id) => nodeById.get(id)!)
      .filter((p) => p && p.rank !== a.rank);
    const bPeers = (incident.get(b.id) ?? [])
      .map((id) => nodeById.get(id)!)
      .filter((p) => p && p.rank !== b.rank);
    for (const pa of aPeers) {
      for (const pb of bPeers) {
        const sameSide = (pa.rank < a.rank && pb.rank < b.rank) || (pa.rank > a.rank && pb.rank > b.rank);
        if (!sameSide) continue;
        if (pa.order > pb.order) cross++;
      }
    }
    return cross;
  };

  for (let pass = 0; pass < 4; pass++) {
    let improved = false;
    for (const list of byRank) {
      for (let i = 0; i < list.length - 1; i++) {
        const a = list[i];
        const b = list[i + 1];
        if ((a.zone ?? "") !== (b.zone ?? "")) continue;
        if (pairCrossings(b, a) < pairCrossings(a, b)) {
          list[i] = b;
          list[i + 1] = a;
          b.order = i;
          a.order = i + 1;
          improved = true;
        }
      }
    }
    if (!improved) break;
  }
  syncOrder();
}

function resolveNodePalette(node: EditorialNode): PaletteEntry {
  if (
    node.tone === "focal" ||
    node.tone === "warn" ||
    node.tone === "link" ||
    node.tone === "closed"
  ) {
    return TONES[node.tone];
  }
  if (node.phaseColor) return PHASE_PALETTE[node.phaseColor];
  return TONES[node.tone ?? "default"];
}

function resolveLegendPalette(item: EditorialLegendItem): PaletteEntry {
  if (
    item.tone === "focal" ||
    item.tone === "warn" ||
    item.tone === "link" ||
    item.tone === "closed"
  ) {
    return TONES[item.tone];
  }
  if (item.phaseColor) return PHASE_PALETTE[item.phaseColor];
  return TONES[item.tone];
}

function nodeSize(
  n: EditorialNode,
  dir: "LR" | "TD",
  portsNeeded: number,
): { w: number; h: number; titleLines: string[]; subLines: string[] } {
  const titleLines = wrapText(n.label, dir === "LR" ? 24 : 28, 3);
  let subLines: string[] = [];
  if (n.sublabelLines?.length) {
    for (const rawSub of n.sublabelLines) {
      for (const wl of wrapText(rawSub, dir === "LR" ? 28 : 26, 2)) {
        if (subLines.length < 4) subLines.push(wl);
      }
    }
  } else if (n.sublabel) {
    subLines = wrapText(n.sublabel, dir === "LR" ? 28 : 28, 3);
  }

  const maxTitleW = Math.max(...titleLines.map((l) => textWidth(l, 13, false, 0)));
  const maxSubW = subLines.length
    ? Math.max(...subLines.map((l) => textWidth(l, 10, false, 0)))
    : 0;
  const tagW = n.tag ? ceil4(textWidth(n.tag, 7.5, true, 0.08) + 12) : 0;
  const badgeWidths = (n.badges ?? []).map((b) =>
    Math.max(22, ceil4(textWidth(b, 7.5, true, 0.06) + 10)),
  );
  const totalBadgesW =
    badgeWidths.reduce((s, bw) => s + bw, 0) + Math.max(0, badgeWidths.length - 1) * 4;
  const hasHeaderStrip = Boolean(n.tag || badgeWidths.length);
  const headerW =
    (tagW ? tagW + 10 : 0) + (totalBadgesW ? totalBadgesW + (tagW ? 10 : 10) : 0) + 12;
  const endPad = n.end ? 22 : 0;

  let w = ceil4(Math.max(148, maxTitleW + 36 + endPad, maxSubW + 32, headerW + endPad));
  let h = ceil4(
    24 +
      titleLines.length * 17 +
      (subLines.length ? subLines.length * 14 + 4 : 0) +
      (hasHeaderStrip ? 20 : 0),
  );
  h = Math.max(56, h);

  if (dir === "LR") {
    h = Math.max(h, ceil4(28 + Math.max(0, portsNeeded - 1) * 14));
  } else {
    w = Math.max(w, ceil4(36 + Math.max(0, portsNeeded - 1) * 18));
  }

  return { w, h, titleLines, subLines };
}

function buildSectionSvg(
  section: EditorialSection,
  sectionIndex: number,
  slugPrefix: string,
): { svg: string; width: number; height: number } {
  const dir = section.direction;
  const mergedEdges = mergeParallelEdges(section.edges);
  const ranks = assignRanks(section.nodes, mergedEdges, dir);

  const nodeMap = new Map<string, LayoutNode>();
  const outDeg = new Map<string, number>();
  const inDeg = new Map<string, number>();
  for (const n of section.nodes) {
    if (n.start) inDeg.set(n.id, (inDeg.get(n.id) ?? 0) + 1);
  }
  for (const e of mergedEdges) {
    if (e.from === e.to) continue;
    outDeg.set(e.from, (outDeg.get(e.from) ?? 0) + 1);
    inDeg.set(e.to, (inDeg.get(e.to) ?? 0) + 1);
  }

  for (const n of section.nodes) {
    const portsNeeded = Math.max(outDeg.get(n.id) ?? 0, inDeg.get(n.id) ?? 0);
    const sized = nodeSize(n, dir, portsNeeded);
    nodeMap.set(n.id, {
      ...n,
      titleLines: sized.titleLines,
      subLines: sized.subLines,
      rank: ranks.get(n.id) ?? 0,
      order: 0,
      x: 0,
      y: 0,
      w: sized.w,
      h: sized.h,
      cx: 0,
      cy: 0,
    });
  }

  const maxRank = Math.max(0, ...[...nodeMap.values()].map((n) => n.rank));
  const byRank: LayoutNode[][] = Array.from({ length: maxRank + 1 }, () => []);
  for (const n of nodeMap.values()) byRank[n.rank].push(n);

  const zoneOrder = new Map<string, number>();
  for (const n of section.nodes) {
    const zk = n.zone ?? "";
    if (!zoneOrder.has(zk)) zoneOrder.set(zk, zoneOrder.size);
  }

  orderRanks(byRank, mergedEdges, zoneOrder);

  // Pair reciprocal edges (u->v and v->u) so they travel in clean parallel tracks
  const pairIndexMap = new Map<string, number>();
  for (const e of mergedEdges) {
    if (e.from === e.to) continue;
    const rev = mergedEdges.find((other) => other.from === e.to && other.to === e.from);
    if (rev) {
      const pairKey = [e.from, e.to].sort().join("\0");
      if (!pairIndexMap.has(pairKey)) pairIndexMap.set(pairKey, pairIndexMap.size);
    }
  }

  // Classify every merged edge
  const classEdges: ClassEdge[] = [];
  for (let idx = 0; idx < mergedEdges.length; idx++) {
    const edge = mergedEdges[idx];
    const u = nodeMap.get(edge.from);
    const v = nodeMap.get(edge.to);
    if (!u || !v) continue;

    const shortLabel = formatEdgeLabel(edge.label, edge.badges);
    const pillW = shortLabel
      ? Math.max(36, ceil4(textWidth(shortLabel, 10, false, 0) + 18))
      : 0;
    const pillH = 20;

    let kind: EdgeKind;
    if (u.id === v.id) {
      kind = "self";
    } else if (u.rank === v.rank) {
      kind = Math.abs(u.order - v.order) === 1 ? "sameRankAdjacent" : "sameRankNonAdjacent";
    } else if (Math.abs(v.rank - u.rank) === 1) {
      kind = "adjacent";
    } else {
      kind = "bus";
    }

    const pairOrder = u.id < v.id ? 0 : 1;
    classEdges.push({
      idx,
      edge,
      u,
      v,
      kind,
      shortLabel,
      pillW,
      pillH,
      pairOrder,
    });
  }

  // Assign gutter indices and outer bus sides/tracks
  const gutterLanes = new Map<number, number>();
  const gutterMaxLabel = new Map<number, number>();
  for (let r = -1; r <= maxRank; r++) {
    gutterLanes.set(r, 0);
    gutterMaxLabel.set(r, 0);
  }
  const bumpGutter = (g: number, pillW: number) => {
    gutterLanes.set(g, (gutterLanes.get(g) ?? 0) + 1);
    gutterMaxLabel.set(g, Math.max(gutterMaxLabel.get(g) ?? 0, pillW));
  };

  // Detect reciprocal sameRankAdjacent pairs so each gets a symmetric lane offset
  const sameAdjMap = new Map<string, ClassEdge[]>();
  for (const ce of classEdges) {
    if (ce.kind === "sameRankAdjacent") {
      const key = [ce.u.id, ce.v.id].sort().join("\0");
      const arr = sameAdjMap.get(key) ?? [];
      arr.push(ce);
      sameAdjMap.set(key, arr);
    }
  }
  for (const arr of sameAdjMap.values()) {
    if (arr.length === 1) {
      arr[0].sameRankOffset = 0;
    } else {
      arr.forEach((ce, i) => {
        ce.sameRankOffset = (i - (arr.length - 1) / 2) * 56;
      });
    }
  }

  // Decide sameRankNonAdjacent gutter (pick adjacent gutter with fewer lanes)
  for (const ce of classEdges) {
    if (ce.kind === "sameRankNonAdjacent") {
      const r = ce.u.rank;
      const gRight = r < maxRank ? r : r - 1;
      const gLeft = r > 0 ? r - 1 : r;
      const g = (gutterLanes.get(gRight) ?? 0) <= (gutterLanes.get(gLeft) ?? 0) ? gRight : gLeft;
      ce.gutterIdx = g;
      bumpGutter(g, ce.pillW);
    } else if (ce.kind === "adjacent") {
      const g = Math.min(ce.u.rank, ce.v.rank);
      ce.gutterIdx = g;
      bumpGutter(g, ce.pillW);
    }
  }

  // Assign outer bus sides geometrically by average rank-order position, keeping reciprocal pairs together
  const avgNormalizedOrder = (n: LayoutNode) => {
    const count = Math.max(1, byRank[n.rank].length);
    return count === 1 ? 0.5 : n.order / (count - 1);
  };

  const busPairSide = new Map<string, Side>();
  const busEdges = classEdges.filter((ce) => ce.kind === "bus");
  // Sort widest span first so outer tracks host longer highways (concentric arches = 0 crossings)
  busEdges.sort((a, b) => {
    const spanA = Math.abs(a.v.rank - a.u.rank);
    const spanB = Math.abs(b.v.rank - b.u.rank);
    if (spanB !== spanA) return spanB - spanA;
    return a.idx - b.idx;
  });

  const busCounts: Record<Side, number> = { top: 0, bottom: 0, left: 0, right: 0 };
  for (const ce of busEdges) {
    const pairKey = [ce.u.id, ce.v.id].sort().join("\0");
    let side = busPairSide.get(pairKey);
    if (!side) {
      const posAvg = (avgNormalizedOrder(ce.u) + avgNormalizedOrder(ce.v)) / 2;
      if (dir === "LR") {
        if (posAvg < 0.48) side = "top";
        else if (posAvg > 0.52) side = "bottom";
        else side = busCounts.top <= busCounts.bottom ? "top" : "bottom";
      } else {
        if (posAvg < 0.48) side = "left";
        else if (posAvg > 0.52) side = "right";
        else side = busCounts.right <= busCounts.left ? "right" : "left";
      }
      busPairSide.set(pairKey, side);
    }
    ce.busSide = side;
    ce.busTrack = busCounts[side]++;

    // Register gutter lanes for bus exit and entry
    const gOut = ce.v.rank > ce.u.rank ? ce.u.rank : ce.u.rank - 1;
    const gIn = ce.v.rank > ce.u.rank ? ce.v.rank - 1 : ce.v.rank;
    bumpGutter(gOut, 0);
    bumpGutter(gIn, 0);
  }

  // Partition each gutter's vertical/horizontal lanes cleanly with zero shared coordinates:
  // [left-side bus tracks (0..)] | [adjacent & sameRankNonAdjacent lanes] | [right-side bus tracks (..total-1)]
  const gutterLeftSlots = new Map<number, ClassEdge[]>();
  const gutterRightSlots = new Map<number, ClassEdge[]>();
  for (const ce of busEdges) {
    const gOut = ce.v.rank > ce.u.rank ? ce.u.rank : ce.u.rank - 1;
    const gIn = ce.v.rank > ce.u.rank ? ce.v.rank - 1 : ce.v.rank;
    if (ce.v.rank > ce.u.rank) {
      // Exits right side of rank u -> left side of gutter gOut
      const l = gutterLeftSlots.get(gOut) ?? [];
      l.push(ce);
      gutterLeftSlots.set(gOut, l);
      // Enters left side of rank v -> right side of gutter gIn
      const r = gutterRightSlots.get(gIn) ?? [];
      r.push(ce);
      gutterRightSlots.set(gIn, r);
    } else {
      // Exits left side of rank u -> right side of gutter gOut
      const r = gutterRightSlots.get(gOut) ?? [];
      r.push(ce);
      gutterRightSlots.set(gOut, r);
      // Enters right side of rank v -> left side of gutter gIn
      const l = gutterLeftSlots.get(gIn) ?? [];
      l.push(ce);
      gutterLeftSlots.set(gIn, l);
    }
  }

  // Compute node spacing and gutter sizes
  const gutterSize = (r: number) => {
    const lanes = gutterLanes.get(r) ?? 0;
    const labelNeed = gutterMaxLabel.get(r) ?? 0;
    if (r < 0 || r >= maxRank) {
      return lanes > 0 ? Math.max(52, ceil4(lanes * 14 + 28)) : 28;
    }
    if (dir === "LR") {
      return Math.max(112, ceil4(Math.max(labelNeed + 44, lanes * 14 + 56)));
    }
    return Math.max(80, ceil4(lanes * 14 + 56));
  };

  // Check if adjacent nodes in same rank share a direct edge (needs extra breathing room for pill)
  const hasDirectSameAdj = (a: LayoutNode, b: LayoutNode) =>
    classEdges.some(
      (ce) =>
        ce.kind === "sameRankAdjacent" &&
        ((ce.u.id === a.id && ce.v.id === b.id) || (ce.u.id === b.id && ce.v.id === a.id)),
    );

  const selfLoopCount = classEdges.filter((ce) => ce.kind === "self").length;
  const busSpacing = 26;
  const topBusBand =
    dir === "LR" ? Math.max(selfLoopCount ? 52 : 0, busCounts.top * busSpacing + (busCounts.top ? 14 : 0)) : selfLoopCount ? 52 : 0;
  const bottomBusBand = dir === "LR" ? busCounts.bottom * busSpacing + (busCounts.bottom ? 14 : 0) : 0;
  const leftBusBand = dir === "TD" ? busCounts.left * busSpacing + (busCounts.left ? 16 : 0) : 0;
  const rightBusBand = dir === "TD" ? busCounts.right * busSpacing + (busCounts.right ? 16 : 0) : 0;

  const hasZones = [...nodeMap.values()].some((n) => n.zone);
  const startCount = [...nodeMap.values()].filter((n) => n.start).length;
  const marginX = 36;
  const marginTop = 32;

  const contentLeft =
    marginX +
    leftBusBand +
    (dir === "LR" && startCount ? 36 : 0) +
    (dir === "LR" ? Math.max(0, gutterSize(-1) - 28) : 0) +
    (hasZones ? 16 : 0);
  const contentTop =
    marginTop + topBusBand + (dir === "TD" && startCount ? 28 : 0) + (hasZones ? 28 : 0);

  if (dir === "LR") {
    let x = contentLeft;
    const rankMaxW: number[] = byRank.map((list) => Math.max(148, ...list.map((n) => n.w)));
    const rankHeights: number[] = byRank.map((list) => {
      let total = 0;
      for (let i = 0; i < list.length; i++) {
        if (i > 0) {
          const sameEdge = hasDirectSameAdj(list[i - 1], list[i]);
          const extraZone = list[i].zone !== list[i - 1].zone ? 28 : 0;
          total += (sameEdge ? 68 : 40) + extraZone;
        }
        total += list[i].h;
      }
      return total;
    });
    const maxColH = Math.max(88, ...rankHeights);

    for (let r = 0; r <= maxRank; r++) {
      const list = byRank[r];
      let y = ceil4(contentTop + Math.max(0, (maxColH - rankHeights[r]) / 2));
      for (let i = 0; i < list.length; i++) {
        if (i > 0) {
          const sameEdge = hasDirectSameAdj(list[i - 1], list[i]);
          const extraZone = list[i].zone !== list[i - 1].zone ? 28 : 0;
          y += (sameEdge ? 68 : 40) + extraZone;
        }
        const n = list[i];
        n.x = x + ceil4((rankMaxW[r] - n.w) / 2);
        n.y = y;
        n.cx = n.x + round4(n.w / 2);
        n.cy = n.y + round4(n.h / 2);
        y += n.h;
      }
      x += rankMaxW[r] + gutterSize(r);
    }

    // Balanced vertical alignment pass: gently center sparse ranks toward their peers
    if (!hasZones) {
      for (let r = 0; r <= maxRank; r++) {
        const list = byRank[r];
        if (list.length !== 1) continue;
        const n = list[0];
        const peers = mergedEdges
          .filter((e) => (e.from === n.id || e.to === n.id) && e.from !== e.to)
          .map((e) => nodeMap.get(e.from === n.id ? e.to : e.from)!)
          .filter((p) => p && p.rank !== n.rank);
        if (!peers.length) continue;
        const targetCy = round4(peers.reduce((s, p) => s + p.cy, 0) / peers.length);
        const clampedCy = Math.max(contentTop + round4(n.h / 2), Math.min(contentTop + maxColH - round4(n.h / 2), targetCy));
        n.cy = clampedCy;
        n.y = clampedCy - round4(n.h / 2);
      }
    }
  } else {
    let y = contentTop;
    const rankMaxH: number[] = byRank.map((list) => Math.max(56, ...list.map((n) => n.h)));
    const rankWidths: number[] = byRank.map((list) => {
      let total = 0;
      for (let i = 0; i < list.length; i++) {
        if (i > 0) {
          const sameEdge = hasDirectSameAdj(list[i - 1], list[i]);
          const extraZone = list[i].zone !== list[i - 1].zone ? 32 : 0;
          total += (sameEdge ? 140 : 40) + extraZone;
        }
        total += list[i].w;
      }
      return total;
    });
    const maxRowW = Math.max(260, ...rankWidths);

    for (let r = 0; r <= maxRank; r++) {
      const list = byRank[r];
      let x = ceil4(contentLeft + Math.max(0, (maxRowW - rankWidths[r]) / 2));
      for (let i = 0; i < list.length; i++) {
        if (i > 0) {
          const sameEdge = hasDirectSameAdj(list[i - 1], list[i]);
          const extraZone = list[i].zone !== list[i - 1].zone ? 32 : 0;
          x += (sameEdge ? 140 : 40) + extraZone;
        }
        const n = list[i];
        n.x = x;
        n.y = y + ceil4((rankMaxH[r] - n.h) / 2);
        n.cx = n.x + round4(n.w / 2);
        n.cy = n.y + round4(n.h / 2);
        x += n.w;
      }
      y += rankMaxH[r] + gutterSize(r);
    }
  }

  // Compute safe zone frames
  const zoneFrames: { title: string; rect: Rect }[] = [];
  if (hasZones) {
    const byZone = new Map<string, LayoutNode[]>();
    for (const n of nodeMap.values()) {
      if (!n.zone) continue;
      const arr = byZone.get(n.zone) ?? [];
      arr.push(n);
      byZone.set(n.zone, arr);
    }
    for (const [zTitle, members] of byZone) {
      const minX = Math.min(...members.map((m) => m.x)) - 18;
      const minY = Math.min(...members.map((m) => m.y)) - 34;
      const maxX = Math.max(...members.map((m) => m.x + m.w)) + 18;
      const maxY = Math.max(...members.map((m) => m.y + m.h)) + 18;
      const rect: Rect = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
      const memberIds = new Set(members.map((m) => m.id));
      const enclosesForeign = [...nodeMap.values()].some(
        (other) => !memberIds.has(other.id) && rectsOverlap(rect, other, 2),
      );
      const overlapsZone = zoneFrames.some((zf) => rectsOverlap(rect, zf.rect, 4));
      if (!enclosesForeign && !overlapsZone) {
        zoneFrames.push({ title: zTitle, rect });
      }
    }
  }

  const allNodes = [...nodeMap.values()];
  const boxMinX = Math.min(...allNodes.map((n) => n.x), ...zoneFrames.map((z) => z.rect.x));
  const boxMinY = Math.min(...allNodes.map((n) => n.y), ...zoneFrames.map((z) => z.rect.y));
  const boxMaxX = Math.max(...allNodes.map((n) => n.x + n.w), ...zoneFrames.map((z) => z.rect.x + z.rect.w));
  const boxMaxY = Math.max(...allNodes.map((n) => n.y + n.h), ...zoneFrames.map((z) => z.rect.y + z.rect.h));

  // Allocate ports along node sides
  type PortReq =
    | { kind: "edge"; ce: ClassEdge; role: "from" | "to"; side: Side; peerPos: number }
    | { kind: "start"; node: LayoutNode; side: Side; peerPos: number };
  const portGroups = new Map<string, PortReq[]>();
  const addPortReq = (nodeId: string, req: PortReq) => {
    const key = `${nodeId}:${req.side}`;
    const arr = portGroups.get(key) ?? [];
    arr.push(req);
    portGroups.set(key, arr);
  };

  for (const n of allNodes) {
    if (!n.start) continue;
    addPortReq(n.id, {
      kind: "start",
      node: n,
      side: dir === "LR" ? "left" : "top",
      peerPos: dir === "LR" ? n.cy : n.cx,
    });
  }

  for (const ce of classEdges) {
    if (ce.kind === "self") continue;
    if (ce.kind === "sameRankAdjacent") {
      if (dir === "LR") {
        const uAbove = ce.u.y < ce.v.y;
        const off = ce.sameRankOffset ?? 0;
        addPortReq(ce.u.id, {
          kind: "edge",
          ce,
          role: "from",
          side: uAbove ? "bottom" : "top",
          peerPos: ce.u.cx + off,
        });
        addPortReq(ce.v.id, {
          kind: "edge",
          ce,
          role: "to",
          side: uAbove ? "top" : "bottom",
          peerPos: ce.v.cx + off,
        });
      } else {
        const uLeft = ce.u.x < ce.v.x;
        const off = ce.sameRankOffset ?? 0;
        addPortReq(ce.u.id, {
          kind: "edge",
          ce,
          role: "from",
          side: uLeft ? "right" : "left",
          peerPos: ce.u.cy + off,
        });
        addPortReq(ce.v.id, {
          kind: "edge",
          ce,
          role: "to",
          side: uLeft ? "left" : "right",
          peerPos: ce.v.cy + off,
        });
      }
      continue;
    }

    if (ce.kind === "sameRankNonAdjacent") {
      const g = ce.gutterIdx ?? ce.u.rank;
      const side: Side = dir === "LR" ? (g >= ce.u.rank ? "right" : "left") : g >= ce.u.rank ? "bottom" : "top";
      addPortReq(ce.u.id, { kind: "edge", ce, role: "from", side, peerPos: dir === "LR" ? ce.v.cy : ce.v.cx });
      addPortReq(ce.v.id, { kind: "edge", ce, role: "to", side, peerPos: dir === "LR" ? ce.u.cy : ce.u.cx });
      continue;
    }

    if (dir === "LR") {
      const fwd = ce.v.rank > ce.u.rank;
      const exitSide: Side = fwd ? "right" : "left";
      const enterSide: Side = fwd ? "left" : "right";
      // Bias peerPos for bus edges so outer tracks map to outer ports (0 intra-pair crossings)
      const busBias =
        ce.kind === "bus"
          ? ce.busSide === "top"
            ? -100000 + (ce.busTrack ?? 0) * 1000
            : 100000 - (ce.busTrack ?? 0) * 1000
          : 0;
      addPortReq(ce.u.id, { kind: "edge", ce, role: "from", side: exitSide, peerPos: ce.v.cy + busBias });
      addPortReq(ce.v.id, { kind: "edge", ce, role: "to", side: enterSide, peerPos: ce.u.cy + busBias });
    } else {
      const fwd = ce.v.rank > ce.u.rank;
      const exitSide: Side = fwd ? "bottom" : "top";
      const enterSide: Side = fwd ? "top" : "bottom";
      const busBias =
        ce.kind === "bus"
          ? ce.busSide === "left"
            ? -100000 + (ce.busTrack ?? 0) * 1000
            : 100000 - (ce.busTrack ?? 0) * 1000
          : 0;
      addPortReq(ce.u.id, { kind: "edge", ce, role: "from", side: exitSide, peerPos: ce.v.cx + busBias });
      addPortReq(ce.v.id, { kind: "edge", ce, role: "to", side: enterSide, peerPos: ce.u.cx + busBias });
    }
  }

  const portKey = (req: PortReq): string =>
    req.kind === "start" ? `start:${req.node.id}` : `${req.ce.idx}:${req.role}`;

  const portCoord = new Map<string, { x: number; y: number }>();
  for (const [key, reqs] of portGroups) {
    const [nodeId, side] = key.split(":") as [string, Side];
    const node = nodeMap.get(nodeId)!;
    reqs.sort((a, b) => {
      if (a.peerPos !== b.peerPos) return a.peerPos - b.peerPos;
      const pa = a.kind === "edge" ? (a.ce.pairOrder ?? 0) : -1;
      const pb = b.kind === "edge" ? (b.ce.pairOrder ?? 0) : -1;
      if (pa !== pb) return pa - pb;
      const ia = a.kind === "edge" ? a.ce.idx : -1;
      const ib = b.kind === "edge" ? b.ce.idx : -1;
      return ia - ib;
    });
    const n = reqs.length;
    const isVertEdge = side === "left" || side === "right";
    const span = isVertEdge ? node.h : node.w;
    const start = isVertEdge ? node.y : node.x;
    for (let k = 0; k < n; k++) {
      let off = round4((span * (k + 1)) / (n + 1));
      off = Math.max(12, Math.min(span - 12, off));
      if (k > 0) {
        const prev = portCoord.get(portKey(reqs[k - 1]));
        if (prev) {
          const prevVal = isVertEdge ? prev.y - node.y : prev.x - node.x;
          if (off - prevVal < 12) off = Math.min(span - 12, prevVal + 12);
        }
      }
      const pt = isVertEdge
        ? { x: side === "left" ? node.x : node.x + node.w, y: start + off }
        : { x: start + off, y: side === "top" ? node.y : node.y + node.h };
      portCoord.set(portKey(reqs[k]), pt);
    }
  }

  // Precompute rank boundaries for gutter lane placement
  const rankRightEdge = new Map<number, number>();
  const rankLeftEdge = new Map<number, number>();
  const rankBottomEdge = new Map<number, number>();
  const rankTopEdge = new Map<number, number>();
  for (let r = 0; r <= maxRank; r++) {
    const list = byRank[r];
    if (!list.length) continue;
    rankLeftEdge.set(r, Math.min(...list.map((n) => n.x)));
    rankRightEdge.set(r, Math.max(...list.map((n) => n.x + n.w)));
    rankTopEdge.set(r, Math.min(...list.map((n) => n.y)));
    rankBottomEdge.set(r, Math.max(...list.map((n) => n.y + n.h)));
  }

  const gutterUsed = new Map<number, number>();
  const nextGutterLane = (g: number) => {
    const leftReserve = gutterLeftSlots.get(g)?.length ?? 0;
    const c = gutterUsed.get(g) ?? leftReserve;
    gutterUsed.set(g, c + 1);
    return c;
  };

  const laneX = (g: number, lane: number, totalOverride?: number) => {
    const total = Math.max(1, totalOverride ?? (gutterLanes.get(g) ?? 1));
    const gLeft =
      g < 0
        ? (rankLeftEdge.get(0) ?? boxMinX) - gutterSize(g) + 14
        : (rankRightEdge.get(g) ?? boxMaxX) + 18;
    const gRight =
      g >= maxRank
        ? (rankRightEdge.get(maxRank) ?? boxMaxX) + gutterSize(g) - 14
        : (rankLeftEdge.get(g + 1) ?? boxMinX) - 18;
    return round4(gLeft + (Math.max(16, gRight - gLeft) * (lane + 1)) / (total + 1));
  };

  const laneY = (g: number, lane: number, totalOverride?: number) => {
    const total = Math.max(1, totalOverride ?? (gutterLanes.get(g) ?? 1));
    const gTop =
      g < 0
        ? (rankTopEdge.get(0) ?? boxMinY) - gutterSize(g) + 14
        : (rankBottomEdge.get(g) ?? boxMaxY) + 18;
    const gBot =
      g >= maxRank
        ? (rankBottomEdge.get(maxRank) ?? boxMaxY) + gutterSize(g) - 14
        : (rankTopEdge.get(g + 1) ?? boxMinY) - 18;
    return round4(gTop + (Math.max(16, gBot - gTop) * (lane + 1)) / (total + 1));
  };

  // Assign non-overlapping concentric gutter lanes for bus edges:
  // outer arches (smaller busTrack) sit closer to their endpoint rank (0.. on left, total-1.. on right).
  const busGutterLane = new Map<string, number>();
  for (const [g, list] of gutterLeftSlots) {
    list.sort((a, b) => (a.busTrack ?? 0) - (b.busTrack ?? 0) || a.idx - b.idx);
    list.forEach((ce, idx) => {
      const role = ce.v.rank > ce.u.rank ? "out" : "in";
      busGutterLane.set(`${ce.idx}:${role}`, idx);
    });
    void g;
  }
  for (const [g, list] of gutterRightSlots) {
    const total = Math.max(1, gutterLanes.get(g) ?? 1);
    list.sort((a, b) => (a.busTrack ?? 0) - (b.busTrack ?? 0) || a.idx - b.idx);
    list.forEach((ce, idx) => {
      const role = ce.v.rank > ce.u.rank ? "in" : "out";
      busGutterLane.set(`${ce.idx}:${role}`, total - 1 - idx);
    });
  }

  // Order non-bus gutter edges consistently to minimize gutter crossings
  const nonBusSorted = [...classEdges].filter((ce) => ce.kind !== "bus");
  nonBusSorted.sort((a, b) => {
    const ya = a.u.cy + a.v.cy;
    const yb = b.u.cy + b.v.cy;
    return ya - yb || a.idx - b.idx;
  });

  const routes: EdgeRoute[] = [];
  const allPlacedSegs: Seg[] = [];

  for (const ce of [...nonBusSorted, ...busEdges]) {
    let pts: { x: number; y: number }[];

    if (ce.kind === "self") {
      const x1 = ce.u.cx - 22;
      const x2 = ce.u.cx + 22;
      const yTop = ce.u.y - 28;
      pts = [
        { x: x1, y: ce.u.y },
        { x: x1, y: yTop },
        { x: x2, y: yTop },
        { x: x2, y: ce.u.y },
      ];
    } else if (ce.kind === "sameRankAdjacent") {
      const pFrom = portCoord.get(`${ce.idx}:from`)!;
      const pTo = portCoord.get(`${ce.idx}:to`)!;
      pts = [pFrom, pTo];
    } else if (ce.kind === "sameRankNonAdjacent") {
      const pFrom = portCoord.get(`${ce.idx}:from`)!;
      const pTo = portCoord.get(`${ce.idx}:to`)!;
      const g = ce.gutterIdx ?? ce.u.rank;
      const lane = nextGutterLane(g);
      if (dir === "LR") {
        const gx = laneX(g, lane);
        pts = [pFrom, { x: gx, y: pFrom.y }, { x: gx, y: pTo.y }, pTo];
      } else {
        const gy = laneY(g, lane);
        pts = [pFrom, { x: pFrom.x, y: gy }, { x: pTo.x, y: gy }, pTo];
      }
    } else if (ce.kind === "adjacent") {
      const pFrom = portCoord.get(`${ce.idx}:from`)!;
      const pTo = portCoord.get(`${ce.idx}:to`)!;
      const g = ce.gutterIdx ?? Math.min(ce.u.rank, ce.v.rank);
      if (dir === "LR") {
        if (Math.abs(pFrom.y - pTo.y) <= 2) {
          const midY = round4((pFrom.y + pTo.y) / 2);
          pts = [
            { x: pFrom.x, y: midY },
            { x: pTo.x, y: midY },
          ];
        } else {
          const gx = laneX(g, nextGutterLane(g));
          pts = [pFrom, { x: gx, y: pFrom.y }, { x: gx, y: pTo.y }, pTo];
        }
      } else {
        if (Math.abs(pFrom.x - pTo.x) <= 2) {
          const midX = round4((pFrom.x + pTo.x) / 2);
          pts = [
            { x: midX, y: pFrom.y },
            { x: midX, y: pTo.y },
          ];
        } else {
          const gy = laneY(g, nextGutterLane(g));
          pts = [pFrom, { x: pFrom.x, y: gy }, { x: pTo.x, y: gy }, pTo];
        }
      }
    } else {
      // Bus edge (|v.rank - u.rank| >= 2): concentric outer highway arches
      const pFrom = portCoord.get(`${ce.idx}:from`)!;
      const pTo = portCoord.get(`${ce.idx}:to`)!;
      const track = ce.busTrack ?? 0;
      const gOut = ce.v.rank > ce.u.rank ? ce.u.rank : ce.u.rank - 1;
      const gIn = ce.v.rank > ce.u.rank ? ce.v.rank - 1 : ce.v.rank;
      const lOut = busGutterLane.get(`${ce.idx}:out`) ?? nextGutterLane(gOut);
      const lIn = busGutterLane.get(`${ce.idx}:in`) ?? nextGutterLane(gIn);

      if (dir === "LR") {
        const gxOut = laneX(gOut, lOut);
        const gxIn = laneX(gIn, lIn);
        const sideTotal = Math.max(1, busCounts[ce.busSide ?? "top"]);
        const sideTrack = ce.busTrack ?? 0;
        // Outermost track (widest span) sits furthest from the node box
        const stepOffset = 24 + (sideTotal - 1 - sideTrack) * busSpacing;
        const yBus = round4(
          ce.busSide === "top" ? boxMinY - stepOffset : boxMaxY + stepOffset,
        );
        pts = [
          pFrom,
          { x: gxOut, y: pFrom.y },
          { x: gxOut, y: yBus },
          { x: gxIn, y: yBus },
          { x: gxIn, y: pTo.y },
          pTo,
        ];
      } else {
        const gyOut = laneY(gOut, lOut);
        const gyIn = laneY(gIn, lIn);
        const sideTotal = Math.max(1, busCounts[ce.busSide ?? "right"]);
        const sideTrack = ce.busTrack ?? 0;
        const stepOffset = 24 + (sideTotal - 1 - sideTrack) * busSpacing;
        const xBus = round4(
          ce.busSide === "left" ? boxMinX - stepOffset : boxMaxX + stepOffset,
        );
        pts = [
          pFrom,
          { x: pFrom.x, y: gyOut },
          { x: xBus, y: gyOut },
          { x: xBus, y: gyIn },
          { x: pTo.x, y: gyIn },
          pTo,
        ];
      }
      void track;
    }

    const segs = segmentsOf(pts);
    allPlacedSegs.push(...segs);
    routes.push({
      ce,
      edge: ce.edge,
      shortLabel: ce.shortLabel,
      pts,
      pathD: "",
      segments: segs,
    });
  }

  // Restore original edge declaration order for deterministic halo/drawing order
  routes.sort((a, b) => a.ce.idx - b.ce.idx);

  // Place collision-free edge label pills BEFORE finalizing bounds so no edge label ever clips
  const placedMasks: Rect[] = [];
  const allNodeRects: Rect[] = allNodes.map((n) => ({ x: n.x, y: n.y, w: n.w, h: n.h }));
  const zoneHeaderRects: Rect[] = zoneFrames.map((z) => ({
    x: z.rect.x,
    y: z.rect.y,
    w: textWidth(z.title.toUpperCase(), 8.5, true, 0.14) + 28,
    h: 24,
  }));

  const isInsideZone = (r: Rect) =>
    zoneFrames.some(
      (z) =>
        r.x >= z.rect.x &&
        r.y >= z.rect.y &&
        r.x + r.w <= z.rect.x + z.rect.w &&
        r.y + r.h <= z.rect.y + z.rect.h,
    );

  // Sort routes so longest/bus labels lock down prime real estate first, then adjacent
  const labelOrder = [...routes].sort((a, b) => {
    const prio = (k: EdgeKind) =>
      k === "self" ? 0 : k === "bus" ? 1 : k === "sameRankAdjacent" ? 2 : 3;
    return prio(a.ce.kind) - prio(b.ce.kind) || b.ce.pillW - a.ce.pillW;
  });

  for (const r of labelOrder) {
    if (!r.shortLabel) continue;
    const mw = r.ce.pillW;
    const mh = r.ce.pillH;

    // Score segments: bus edges strongly prefer their outer highway segment;
    // other edges prefer longest horizontal segment that fits, else longest vertical segment.
    const sortedSegs = r.segments
      .map((seg, segIdx) => {
        const isHoriz = seg.y1 === seg.y2;
        const len = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
        const isBusHighway = r.ce.kind === "bus" && segIdx === 2;
        const isSelfTop = r.ce.kind === "self" && segIdx === 1;
        const fitsHoriz = isHoriz && len >= mw + 16;
        const score =
          (isBusHighway || isSelfTop ? 10000 : 0) +
          (fitsHoriz ? 2000 : isHoriz ? 400 : 800) +
          len;
        return { seg, segIdx, len, isHoriz, score };
      })
      .sort((a, b) => b.score - a.score);

    const fracs = [0.5, 0.38, 0.62, 0.28, 0.72, 0.18, 0.82];
    const strictCands: Rect[] = [];
    const relaxedCands: { rect: Rect; edgeHits: number }[] = [];

    for (const item of sortedSegs) {
      if (item.len < 24) continue;
      const { seg, isHoriz, segIdx } = item;
      const isLastSeg = segIdx === r.segments.length - 1;
      for (const rawT of fracs) {
        const t = isLastSeg && rawT > 0.72 ? 0.72 : rawT;
        const cx = round4(seg.x1 + (seg.x2 - seg.x1) * t);
        const cy = round4(seg.y1 + (seg.y2 - seg.y1) * t);

        // Place pill centered directly ON the segment line
        const cand: Rect = {
          x: round4(cx - mw / 2),
          y: round4(cy - mh / 2),
          w: mw,
          h: mh,
        };

        if (allNodeRects.some((nr) => rectsOverlap(cand, nr, 5))) continue;
        if (zoneHeaderRects.some((zh) => rectsOverlap(cand, zh, 3))) continue;
        if (placedMasks.some((pm) => rectsOverlap(cand, pm, 5))) continue;

        let otherEdgeHits = 0;
        for (const other of routes) {
          if (other === r) continue;
          if (other.segments.some((os) => segIntersectsRect(os, cand, 3))) {
            otherEdgeHits++;
          }
        }
        if (otherEdgeHits === 0 && (!isHoriz || item.len >= mw + 8 || r.ce.kind === "self")) {
          strictCands.push(cand);
        } else {
          relaxedCands.push({ rect: cand, edgeHits: otherEdgeHits });
        }
      }
    }

    let chosen: Rect | undefined = strictCands[0];
    if (!chosen && relaxedCands.length) {
      relaxedCands.sort((a, b) => a.edgeHits - b.edgeHits);
      chosen = relaxedCands[0].rect;
    }

    // Guaranteed fallback: search outward around the longest segment midpoint so a label is NEVER dropped
    if (!chosen && sortedSegs.length) {
      const anchorSeg = sortedSegs[0].seg;
      const ax = round4((anchorSeg.x1 + anchorSeg.x2) / 2);
      const ay = round4((anchorSeg.y1 + anchorSeg.y2) / 2);
      const offsets = [0, -14, 14, -26, 26, -38, 38, -52, 52];
      outer: for (const dy of offsets) {
        for (const dx of [0, -24, 24, -48, 48]) {
          const cand: Rect = {
            x: round4(ax + dx - mw / 2),
            y: round4(ay + dy - mh / 2),
            w: mw,
            h: mh,
          };
          if (
            !allNodeRects.some((nr) => rectsOverlap(cand, nr, 4)) &&
            !zoneHeaderRects.some((zh) => rectsOverlap(cand, zh, 2)) &&
            !placedMasks.some((pm) => rectsOverlap(cand, pm, 4))
          ) {
            chosen = cand;
            break outer;
          }
        }
      }
      if (!chosen) {
        chosen = { x: round4(ax - mw / 2), y: round4(ay - mh / 2), w: mw, h: mh };
      }
    }

    if (chosen) {
      placedMasks.push(chosen);
      r.labelBox = {
        ...chosen,
        tx: round4(chosen.x + chosen.w / 2),
        ty: chosen.y + 13.5,
        bg: isInsideZone(chosen) ? "#f1f5f9" : "#ffffff",
      };
    }
  }

  // Compute true diagram bounds including nodes, zones, routes, start dots, and label pills
  const allXs = [
    boxMinX,
    boxMaxX,
    ...allPlacedSegs.flatMap((s) => [s.x1, s.x2]),
    ...placedMasks.flatMap((m) => [m.x, m.x + m.w]),
  ];
  const allYs = [
    boxMinY,
    boxMaxY,
    ...allPlacedSegs.flatMap((s) => [s.y1, s.y2]),
    ...placedMasks.flatMap((m) => [m.y, m.y + m.h]),
  ];

  const startPadLeft = dir === "LR" && startCount ? 34 : 0;
  const startPadTop = dir === "TD" && startCount ? 30 : 0;

  const minAllX = Math.min(...allXs) - startPadLeft;
  const minAllY = Math.min(...allYs) - startPadTop;
  const maxAllX = Math.max(...allXs);
  const maxAllY = Math.max(...allYs);

  const shiftX = ceil4(36 - minAllX);
  const shiftY = ceil4(32 - minAllY);

  for (const n of allNodes) {
    n.x += shiftX;
    n.y += shiftY;
    n.cx += shiftX;
    n.cy += shiftY;
  }
  for (const z of zoneFrames) {
    z.rect.x += shiftX;
    z.rect.y += shiftY;
  }
  for (const r of routes) {
    r.pts = r.pts.map((p) => ({ x: p.x + shiftX, y: p.y + shiftY }));
    r.segments = segmentsOf(r.pts);
    r.pathD = orthoPath(r.pts, 10);
    if (r.labelBox) {
      r.labelBox.x += shiftX;
      r.labelBox.y += shiftY;
      r.labelBox.tx += shiftX;
      r.labelBox.ty += shiftY;
    }
  }

  const contentRight = ceil4(maxAllX + shiftX + 36);
  const contentBottom = ceil4(maxAllY + shiftY + 28);
  const svgW = Math.max(760, contentRight);

  // Wrap legend items across rows if needed so NO legend item is ever dropped
  const legendPadX = 28;
  const legendStartX = 96;
  const legendMaxX = svgW - legendPadX;
  const legendRows: { item: EditorialLegendItem; x: number; row: number; w: number }[] = [];
  let lx = legendStartX;
  let lrow = 0;
  for (const item of section.legend) {
    const lw = ceil4(textWidth(item.label, 10.5, false, 0));
    const itemW = 28 + lw + 22;
    if (lx > legendStartX && lx + itemW > legendMaxX) {
      lx = legendStartX;
      lrow++;
    }
    legendRows.push({ item, x: lx, row: lrow, w: itemW });
    lx += itemW;
  }
  const legendRowCount = section.legend.length ? lrow + 1 : 0;
  const legendHeight = legendRowCount ? 22 + legendRowCount * 26 + 12 : 20;
  const svgH = contentBottom + legendHeight;

  // Render SVG
  const titleId = `${slugPrefix}-${sectionIndex}-title`;
  const descId = `${slugPrefix}-${sectionIndex}-desc`;
  const mPrefix = `${slugPrefix}-${sectionIndex}-`;

  const out: string[] = [];
  out.push(
    `<svg viewBox="0 0 ${svgW} ${svgH}" width="${svgW}" height="${svgH}" style="min-width:min(100%,${svgW}px)" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${titleId} ${descId}">`,
  );
  out.push(`<title id="${titleId}">${escXml(section.title || "Statechart diagram")}</title>`);
  out.push(
    `<desc id="${descId}">${escXml(section.subtitle || "Orthogonal editorial diagram generated directly from the verified IR.")}</desc>`,
  );
  out.push(`<defs>`);
  out.push(
    `  <pattern id="${mPrefix}grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.85" fill="#cbd5e1" opacity="0.42"/></pattern>`,
  );
  out.push(
    `  <filter id="${mPrefix}shadow" x="-6%" y="-8%" width="112%" height="122%"><feDropShadow dx="0" dy="1.5" stdDeviation="2.2" flood-color="#0f172a" flood-opacity="0.06"/></filter>`,
  );
  out.push(
    `  <marker id="${mPrefix}arrow" markerWidth="9" markerHeight="7" refX="7.5" refY="3.5" orient="auto"><polygon points="0 0.5, 8.5 3.5, 0 6.5, 2 3.5" fill="#475569"/></marker>`,
  );
  out.push(
    `  <marker id="${mPrefix}arrow-focal" markerWidth="9" markerHeight="7" refX="7.5" refY="3.5" orient="auto"><polygon points="0 0.5, 8.5 3.5, 0 6.5, 2 3.5" fill="#dc2626"/></marker>`,
  );
  out.push(
    `  <marker id="${mPrefix}arrow-link" markerWidth="9" markerHeight="7" refX="7.5" refY="3.5" orient="auto"><polygon points="0 0.5, 8.5 3.5, 0 6.5, 2 3.5" fill="#2563eb"/></marker>`,
  );
  out.push(
    `  <marker id="${mPrefix}arrow-warn" markerWidth="9" markerHeight="7" refX="7.5" refY="3.5" orient="auto"><polygon points="0 0.5, 8.5 3.5, 0 6.5, 2 3.5" fill="#d97706"/></marker>`,
  );
  for (let ni = 0; ni < allNodes.length; ni++) {
    const n = allNodes[ni];
    out.push(
      `  <clipPath id="${mPrefix}clip-${ni}"><rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10"/></clipPath>`,
    );
  }
  out.push(`</defs>`);

  // Paper background + subtle dot grid
  out.push(
    `<rect class="svg-paper" width="100%" height="100%" rx="10" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>`,
  );
  out.push(`<rect width="${svgW}" height="${contentBottom}" fill="url(#${mPrefix}grid)"/>`);

  // Zone frames
  for (const z of zoneFrames) {
    out.push(
      `<g class="zone-frame"><rect x="${z.rect.x}" y="${z.rect.y}" width="${z.rect.w}" height="${z.rect.h}" rx="10" fill="rgba(241,245,249,0.75)" stroke="rgba(100,116,139,0.28)" stroke-width="1" stroke-dasharray="4,3"/><text x="${z.rect.x + 14}" y="${z.rect.y + 18}" fill="#475569" font-size="9" font-weight="600" font-family="${FONT_MONO}" letter-spacing="0.12em">${escXml(z.title.toUpperCase())}</text></g>`,
    );
  }

  // Start dots
  for (const n of allNodes) {
    if (!n.start) continue;
    const pt = portCoord.get(`start:${n.id}`);
    if (dir === "LR") {
      const sy = pt ? pt.y + shiftY : n.cy;
      const sx = n.x - 28;
      out.push(
        `<line x1="${sx + 6}" y1="${sy}" x2="${n.x - 1}" y2="${sy}" stroke="#334155" stroke-width="1.5" marker-end="url(#${mPrefix}arrow)"/>`,
      );
      out.push(`<circle cx="${sx}" cy="${sy}" r="8.5" fill="rgba(15,23,42,0.08)"/>`);
      out.push(`<circle cx="${sx}" cy="${sy}" r="5" fill="#0f172a"/>`);
    } else {
      const sx = pt ? pt.x + shiftX : n.cx;
      const sy = n.y - 24;
      out.push(
        `<line x1="${sx}" y1="${sy + 6}" x2="${sx}" y2="${n.y - 1}" stroke="#334155" stroke-width="1.5" marker-end="url(#${mPrefix}arrow)"/>`,
      );
      out.push(`<circle cx="${sx}" cy="${sy}" r="8.5" fill="rgba(15,23,42,0.08)"/>`);
      out.push(`<circle cx="${sx}" cy="${sy}" r="5" fill="#0f172a"/>`);
    }
  }

  // Connectors with crossing halos
  for (const r of routes) {
    const tone = r.edge.tone ?? "muted";
    const stroke =
      tone === "focal"
        ? "#dc2626"
        : tone === "link"
          ? "#2563eb"
          : tone === "warn"
            ? "#d97706"
            : "#64748b";
    const marker =
      tone === "focal"
        ? `${mPrefix}arrow-focal`
        : tone === "link"
          ? `${mPrefix}arrow-link`
          : tone === "warn"
            ? `${mPrefix}arrow-warn`
            : `${mPrefix}arrow`;
    const sw = r.edge.thick ? "2.2" : tone === "focal" ? "1.7" : "1.4";
    const dash = r.edge.dotted
      ? ` stroke-dasharray="3,3"`
      : r.edge.dashed
        ? ` stroke-dasharray="6,4"`
        : "";
    const rulesAttr = r.edge.rules?.length ? ` data-rules="${escXml(r.edge.rules.join(","))}"` : "";
    const tip = r.edge.label ? `<title>${escXml(r.edge.label)}</title>` : "";
    const haloW = (Number(sw) + 4.5).toFixed(1);
    out.push(
      `<g class="edge ${TONES[tone].cssClass}" data-from="${escXml(r.edge.from)}" data-to="${escXml(r.edge.to)}"${rulesAttr}>${tip}<path d="${r.pathD}" fill="none" stroke="#f8fafc" stroke-width="${haloW}" stroke-linecap="round"/><path d="${r.pathD}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"${dash} marker-end="url(#${marker})"/></g>`,
    );
  }

  // Edge label pills
  for (const r of routes) {
    if (!r.shortLabel || !r.labelBox) continue;
    const lb = r.labelBox;
    const tone = r.edge.tone ?? "muted";
    const pillStroke =
      tone === "focal"
        ? "rgba(220,38,38,0.38)"
        : tone === "link"
          ? "rgba(37,99,235,0.38)"
          : tone === "warn"
            ? "rgba(217,119,6,0.38)"
            : "#cbd5e1";
    const textFill =
      tone === "focal"
        ? "#b91c1c"
        : tone === "link"
          ? "#1d4ed8"
          : tone === "warn"
            ? "#b45309"
            : "#334155";
    const fontWeight = tone === "link" || tone === "focal" ? "600" : "500";
    out.push(
      `<g class="edge-label" data-from="${escXml(r.edge.from)}" data-to="${escXml(r.edge.to)}"><rect x="${lb.x}" y="${lb.y}" width="${lb.w}" height="${lb.h}" rx="9" fill="${lb.bg}" stroke="${pillStroke}" stroke-width="1"/><text x="${lb.tx}" y="${lb.ty}" fill="${textFill}" font-size="10" font-weight="${fontWeight}" font-family="${FONT_SANS}" text-anchor="middle">${escXml(r.shortLabel)}</text></g>`,
    );
  }

  // Nodes
  for (let ni = 0; ni < allNodes.length; ni++) {
    const n = allNodes[ni];
    const tone = n.tone ?? "default";
    const p = resolveNodePalette(n);
    const dash = n.dotted ? ` stroke-dasharray="3,3"` : n.dashed ? ` stroke-dasharray="6,4"` : "";
    const sw = tone === "focal" || tone === "warn" || tone === "link" ? "1.8" : "1.2";
    const rulesAttr = n.rules?.length ? ` data-rules="${escXml(n.rules.join(","))}"` : "";

    out.push(
      `<g class="node ${p.cssClass}" data-id="${escXml(n.id)}"${rulesAttr}>`,
    );
    if (n.detail || n.label) {
      out.push(`  <title>${escXml(n.detail ? `${n.label} — ${n.detail}` : n.label)}</title>`);
    }
    out.push(
      `  <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10" fill="${p.fill}" stroke="${p.stroke}" stroke-width="${sw}"${dash} filter="url(#${mPrefix}shadow)"/>`,
    );
    // Crisp left accent strip clipped cleanly to node corner radius
    out.push(
      `  <rect x="${n.x}" y="${n.y}" width="4.5" height="${n.h}" fill="${p.accent}" clip-path="url(#${mPrefix}clip-${ni})"/>`,
    );

    if (n.tag) {
      const tw = ceil4(textWidth(n.tag, 7.5, true, 0.08) + 12);
      out.push(
        `  <rect x="${n.x + 11}" y="${n.y + 7}" width="${tw}" height="14" rx="4" fill="rgba(255,255,255,0.75)" stroke="${p.tagStroke}" stroke-width="0.9"/>`,
      );
      out.push(
        `  <text x="${n.x + 11 + round4(tw / 2)}" y="${n.y + 16.5}" fill="${p.text}" font-size="7.5" font-weight="600" font-family="${FONT_MONO}" text-anchor="middle" letter-spacing="0.08em">${escXml(n.tag)}</text>`,
      );
    }

    if (n.badges?.length) {
      let rxCursor = n.x + n.w - 9 - (n.end ? 22 : 0);
      for (let bi = n.badges.length - 1; bi >= 0; bi--) {
        const badge = n.badges[bi];
        const isRuleBadge = /^R\d+$/i.test(badge);
        const bw = Math.max(22, ceil4(textWidth(badge, 7.5, true, 0.06) + 10));
        const bx = rxCursor - bw;
        const bStroke = isRuleBadge ? "#dc2626" : p.tagStroke;
        const bFill = isRuleBadge ? "#fee2e2" : "rgba(15,23,42,0.06)";
        const bText = isRuleBadge ? "#b91c1c" : p.text;
        out.push(
          `  <rect x="${bx}" y="${n.y + 7}" width="${bw}" height="14" rx="4" fill="${bFill}" stroke="${bStroke}" stroke-width="0.9"/>`,
        );
        out.push(
          `  <text x="${bx + round4(bw / 2)}" y="${n.y + 16.5}" fill="${bText}" font-size="7.5" font-family="${FONT_MONO}" font-weight="600" text-anchor="middle" letter-spacing="0.06em">${escXml(badge)}</text>`,
        );
        rxCursor = bx - 4;
      }
    }

    if (n.end) {
      out.push(
        `  <circle cx="${n.x + n.w - 16}" cy="${n.y + 15}" r="6.5" fill="none" stroke="${p.stroke}" stroke-width="1.2"/>`,
      );
      out.push(`  <circle cx="${n.x + n.w - 16}" cy="${n.y + 15}" r="3.5" fill="${p.stroke}"/>`);
    }

    const bodyTop = n.y + (n.tag || n.badges?.length ? 28 : 11);
    const totalTextH =
      n.titleLines.length * 17 + (n.subLines.length ? n.subLines.length * 14 + 3 : 0);
    const availH = n.y + n.h - bodyTop - 7;
    let ty = bodyTop + Math.max(11, Math.round((availH - totalTextH) / 2) + 12);

    for (const line of n.titleLines) {
      out.push(
        `  <text x="${n.cx + 2}" y="${ty}" fill="#0f172a" font-size="13" font-weight="600" font-family="${FONT_SANS}" text-anchor="middle">${escXml(line)}</text>`,
      );
      ty += 17;
    }
    if (n.subLines.length) {
      ty += 2;
      for (const sline of n.subLines) {
        out.push(
          `  <text x="${n.cx + 2}" y="${ty}" fill="${p.subText}" font-size="10" font-weight="500" font-family="${FONT_SANS}" text-anchor="middle">${escXml(sline)}</text>`,
        );
        ty += 14;
      }
    }
    out.push(`</g>`);
  }

  // Bottom footer legend strip (wrapping cleanly, never dropping items)
  if (legendRows.length) {
    const ly = contentBottom;
    out.push(
      `<line x1="20" y1="${ly}" x2="${svgW - 20}" y2="${ly}" stroke="#e2e8f0" stroke-width="1"/>`,
    );
    out.push(
      `<text x="28" y="${ly + 28}" fill="#64748b" font-size="9" font-weight="600" font-family="${FONT_MONO}" letter-spacing="0.14em">LEGEND</text>`,
    );
    for (const entry of legendRows) {
      const { item, x, row } = entry;
      const ry = ly + 17 + row * 26;
      const p = resolveLegendPalette(item);
      if (item.kind === "start") {
        out.push(`<circle cx="${x + 11}" cy="${ry + 7}" r="7" fill="rgba(15,23,42,0.08)"/>`);
        out.push(`<circle cx="${x + 11}" cy="${ry + 7}" r="4" fill="#0f172a"/>`);
        out.push(
          `<text x="${x + 26}" y="${ry + 10.5}" fill="#334155" font-size="10.5" font-weight="500" font-family="${FONT_SANS}">${escXml(item.label)}</text>`,
        );
      } else if (item.kind === "edge") {
        const stroke =
          item.tone === "focal"
            ? "#dc2626"
            : item.tone === "link"
              ? "#2563eb"
              : item.tone === "warn"
                ? "#d97706"
                : "#64748b";
        const marker =
          item.tone === "focal"
            ? `${mPrefix}arrow-focal`
            : item.tone === "link"
              ? `${mPrefix}arrow-link`
              : item.tone === "warn"
                ? `${mPrefix}arrow-warn`
                : `${mPrefix}arrow`;
        const dash = item.dotted ? ` stroke-dasharray="3,3"` : item.dashed ? ` stroke-dasharray="5,4"` : "";
        out.push(
          `<line x1="${x}" y1="${ry + 7}" x2="${x + 20}" y2="${ry + 7}" stroke="${stroke}" stroke-width="${item.thick ? "2.2" : "1.5"}"${dash} marker-end="url(#${marker})"/>`,
        );
        out.push(
          `<text x="${x + 28}" y="${ry + 10.5}" fill="${p.subText}" font-size="10.5" font-weight="500" font-family="${FONT_SANS}">${escXml(item.label)}</text>`,
        );
      } else {
        const dash = item.dotted ? ` stroke-dasharray="3,3"` : item.dashed ? ` stroke-dasharray="5,4"` : "";
        out.push(
          `<rect x="${x}" y="${ry}" width="22" height="14" rx="4" fill="${p.fill}" stroke="${p.stroke}" stroke-width="1.4"${dash}/>`,
        );
        out.push(
          `<text x="${x + 28}" y="${ry + 10.5}" fill="#334155" font-size="10.5" font-weight="500" font-family="${FONT_SANS}">${escXml(item.label)}</text>`,
        );
      }
    }
  }

  out.push(`</svg>`);
  return { svg: out.join("\n"), width: svgW, height: svgH };
}

/**
 * Render one or more sections as a standalone XML SVG document.
 * Stacks multiple regions vertically with a shared outer frame when >1 section is present.
 */
export function renderEditorialSvg(
  sections: EditorialSection[],
  slugPrefix = "statechart",
): { svg: string; width: number; height: number } {
  const built = sections.map((sec, idx) => ({
    sec,
    ...buildSectionSvg(sec, idx, slugPrefix),
  }));

  if (built.length === 1) {
    return {
      svg: `<?xml version="1.0" encoding="UTF-8"?>\n${built[0].svg}`,
      width: built[0].width,
      height: built[0].height,
    };
  }

  const maxW = Math.max(760, ...built.map((b) => b.width));
  const gap = 24;
  const headerH = 28;
  let y = 0;
  const parts: string[] = [];
  for (const b of built) {
    if (b.sec.title) {
      parts.push(
        `<text x="4" y="${y + 18}" fill="#0f172a" font-size="13" font-weight="600" font-family="${FONT_SANS}">${escXml(b.sec.title)}</text>`,
      );
      y += headerH;
    }
    parts.push(`<g transform="translate(0,${y})">${b.svg}</g>`);
    y += b.height + gap;
  }
  const totalH = Math.max(120, y - gap);
  const svg = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg viewBox="0 0 ${maxW} ${totalH}" width="${maxW}" height="${totalH}" xmlns="http://www.w3.org/2000/svg">`,
    ...parts,
    `</svg>`,
  ].join("\n");
  return { svg, width: maxW, height: totalH };
}

export function renderEditorialHtml(page: EditorialPage): string {
  const slug =
    page.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "statechart";
  const svgs = page.sections.map((sec, i) => ({
    section: sec,
    ...buildSectionSvg(sec, i, slug),
  }));

  const cardGridClass =
    (page.cards?.length ?? 0) >= 3
      ? "cards-asymmetric"
      : (page.cards?.length ?? 0) === 2
        ? "cards-two"
        : "cards-one";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escXml(page.title)}</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --color-paper:       #f8fafc;
      --color-paper-2:     #f1f5f9;
      --color-ink:         #0f172a;
      --color-muted:       #475569;
      --color-soft:        #64748b;
      --color-rule:        #e2e8f0;
      --color-accent:      #dc2626;
      --color-accent-tint: #fef2f2;
      --color-link:        #2563eb;
      --font-sans:         ${FONT_SANS};
      --font-serif:        'Instrument Serif', 'Georgia', serif;
      --font-mono:         ${FONT_MONO};
    }

    body {
      font-family: var(--font-sans);
      background: var(--color-paper);
      color: var(--color-ink);
      line-height: 1.55;
      padding: 2rem 1.5rem 3rem;
    }

    .container {
      max-width: 1120px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .container > * {
      min-width: 0;
      max-width: 100%;
    }

    .header {
      border-bottom: 1px solid var(--color-rule);
      padding-bottom: 1.25rem;
    }
    .eyebrow {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--color-soft);
      margin-bottom: 0.45rem;
    }
    h1 {
      font-family: var(--font-serif);
      font-size: clamp(1.75rem, 2.8vw + 0.75rem, 2.4rem);
      font-weight: 400;
      letter-spacing: -0.02em;
      line-height: 1.1;
      color: var(--color-ink);
      margin-bottom: 0.45rem;
    }
    .subtitle {
      font-size: 0.95rem;
      color: var(--color-muted);
      max-width: 72ch;
      margin-bottom: 1rem;
    }

    .metrics {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 0.75rem;
    }
    .metric {
      background: #ffffff;
      border: 1px solid var(--color-rule);
      border-radius: 8px;
      padding: 0.75rem 0.95rem;
    }
    .metric.focal {
      background: var(--color-accent-tint);
      border-color: rgba(220,38,38,0.45);
    }
    .metric-label {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--color-soft);
      margin-bottom: 0.2rem;
    }
    .metric.focal .metric-label { color: var(--color-accent); }
    .metric-value {
      font-family: var(--font-serif);
      font-size: 1.5rem;
      line-height: 1.1;
      color: var(--color-ink);
    }
    .metric-note {
      font-size: 0.76rem;
      color: var(--color-muted);
      margin-top: 0.15rem;
    }

    .section-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: baseline;
      gap: 0.75rem;
      margin-bottom: 0.75rem;
    }
    h2 {
      font-family: var(--font-serif);
      font-size: 1.4rem;
      font-weight: 400;
      letter-spacing: -0.015em;
      color: var(--color-ink);
    }
    .section-meta {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      color: var(--color-soft);
    }

    .diagram-frame {
      background: #ffffff;
      border: 1px solid var(--color-rule);
      border-radius: 10px;
      padding: 0.75rem;
    }
    .diagram-container {
      width: 100%;
      overflow-x: auto;
    }
    .diagram-container svg {
      width: 100%;
      height: auto;
      display: block;
    }
    .diagram-container svg .node {
      cursor: pointer;
      transition: opacity 0.15s ease;
    }
    .diagram-container svg .edge,
    .diagram-container svg .edge-label {
      transition: opacity 0.15s ease;
    }
    .diagram-container svg.is-hovering .node.is-dim,
    .diagram-container svg.is-hovering .edge.is-dim,
    .diagram-container svg.is-hovering .edge-label.is-dim {
      opacity: 0.22;
    }
    @media print {
      .diagram-container { overflow-x: visible; }
      .diagram-container svg { min-width: 0 !important; }
    }

    .cards-asymmetric {
      display: grid;
      grid-template-columns: 1.15fr 1fr 0.95fr;
      gap: 1rem;
    }
    .cards-two {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 1rem;
    }
    .cards-one {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1rem;
    }
    @media (max-width: 900px) {
      .cards-asymmetric, .cards-two { grid-template-columns: 1fr; }
    }

    .card {
      background: #ffffff;
      border: 1px solid var(--color-rule);
      border-radius: 8px;
      padding: 1.1rem;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }
    .card.tone-focal { border-left: 3px solid var(--color-accent); }
    .card.tone-warn { border-left: 3px solid #d97706; }
    .card.tone-closed { border-left: 3px solid #059669; }
    .card-header {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      padding-bottom: 0.6rem;
      border-bottom: 1px solid var(--color-rule);
    }
    .card-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
      background: var(--color-muted);
    }
    .card-dot.focal { background: var(--color-accent); }
    .card-dot.warn { background: #d97706; }
    .card-dot.link { background: var(--color-link); }
    .card-dot.closed { background: #059669; }
    .card h3 {
      font-family: var(--font-mono);
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--color-ink);
    }
    .card p, .card li {
      font-size: 0.84rem;
      color: var(--color-muted);
    }
    .card ol {
      padding-left: 1.25rem;
      display: grid;
      gap: 0.2rem;
    }
    .card ul {
      list-style: none;
      display: grid;
      gap: 0.3rem;
    }
    .card ul li {
      padding-left: 0.85rem;
      position: relative;
    }
    .card ul li::before {
      content: '—';
      position: absolute;
      left: 0;
      color: #cbd5e1;
    }
    code {
      font-family: var(--font-mono);
      font-size: 0.82em;
      background: var(--color-paper-2);
      padding: 1px 5px;
      border-radius: 3px;
    }

    .ledger-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .ledger-entry {
      background: #ffffff;
      border: 1px solid var(--color-rule);
      border-radius: 8px;
      padding: 0.9rem 1.05rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .ledger-entry.tone-focal { border-left: 3px solid var(--color-accent); }
    .ledger-entry.tone-warn { border-left: 3px solid #d97706; }
    .ledger-entry.tone-link { border-left: 3px solid var(--color-link); }
    .ledger-entry.tone-closed { border-left: 3px solid #059669; }
    .ledger-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
    }
    .ledger-index {
      font-family: var(--font-mono);
      font-size: 0.72rem;
      font-weight: 600;
      padding: 1px 6px;
      border-radius: 4px;
      background: var(--color-paper-2);
      color: var(--color-ink);
    }
    .ledger-title {
      font-family: var(--font-mono);
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--color-ink);
    }
    .ledger-kind {
      margin-left: auto;
      font-family: var(--font-mono);
      font-size: 0.68rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--color-soft);
      border: 1px solid var(--color-rule);
      padding: 1px 6px;
      border-radius: 4px;
    }
    .ledger-code {
      font-family: var(--font-mono);
      font-size: 0.76rem;
      line-height: 1.45;
      background: var(--color-paper);
      border: 1px solid var(--color-rule);
      border-radius: 6px;
      padding: 0.55rem 0.7rem;
      overflow-x: auto;
      white-space: pre-wrap;
      word-break: break-word;
      color: var(--color-ink);
    }
    .ledger-row {
      font-size: 0.8rem;
      color: var(--color-muted);
      display: flex;
      flex-wrap: wrap;
      gap: 0.35rem 0.6rem;
      align-items: baseline;
    }
    .ledger-key {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-soft);
    }
    .ledger-details {
      background: var(--color-paper);
      padding: 0.45rem 0.65rem;
    }
    .ledger-details summary {
      font-size: 0.74rem;
      color: var(--color-muted);
    }
    .ledger-details pre {
      margin-top: 0.45rem;
    }

    details {
      background: #ffffff;
      border: 1px solid var(--color-rule);
      border-radius: 8px;
      padding: 0.9rem 1.1rem;
    }
    summary {
      cursor: pointer;
      font-family: var(--font-mono);
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--color-ink);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 0.75rem;
      font-size: 0.8rem;
    }
    th, td {
      text-align: left;
      padding: 0.5rem 0.65rem;
      border-bottom: 1px solid var(--color-rule);
      vertical-align: top;
    }
    th {
      font-family: var(--font-mono);
      font-size: 0.68rem;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--color-soft);
      background: var(--color-paper-2);
    }

    .footer {
      border-top: 1px solid var(--color-rule);
      padding-top: 1rem;
      font-family: var(--font-mono);
      font-size: 0.72rem;
      color: var(--color-soft);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 0.75rem;
    }
  </style>
</head>
<body>
  <main class="container">
    <header class="header">
      <p class="eyebrow">${escXml(page.eyebrow)}</p>
      <h1>${escXml(page.title)}</h1>
      <p class="subtitle">${escXml(page.subtitle)}</p>
      <div class="metrics">
        ${page.metrics
          .map(
            (m) => `<div class="metric${m.focal ? " focal" : ""}">
          <div class="metric-label">${escXml(m.label)}</div>
          <div class="metric-value">${escXml(m.value)}</div>
          ${m.note ? `<div class="metric-note">${escXml(m.note)}</div>` : ""}
        </div>`,
          )
          .join("\n        ")}
      </div>
    </header>

    ${svgs
      .map(
        ({ section, svg, width, height }) => `<section>
      <div class="section-head">
        <h2>${escXml(section.title || page.title)}</h2>
        <span class="section-meta">${escXml(section.subtitle || `${section.nodes.length} nodes · ${section.edges.length} edges · ${width}×${height}`)}</span>
      </div>
      <div class="diagram-frame">
        <div class="diagram-container">
          ${svg}
        </div>
      </div>
    </section>`,
      )
      .join("\n\n    ")}

    ${
      page.cards?.length
        ? `<section>
      <div class="section-head">
        <h2>${escXml(page.cardsHeading || "Findings")}</h2>
        ${page.cardsMeta ? `<span class="section-meta">${escXml(page.cardsMeta)}</span>` : ""}
      </div>
      <div class="${cardGridClass}">
        ${page.cards
          .map((c) => {
            const tone = c.tone ?? "default";
            return `<article class="card tone-${tone}">
          <div class="card-header">
            <span class="card-dot ${tone}"></span>
            <h3>${escXml(c.title)}</h3>
          </div>
          <p>${escXml(c.summary)}</p>
          ${
            c.steps?.length
              ? `<ol start="0">${c.steps.map((st) => `<li>${escXml(st)}</li>`).join("")}</ol>`
              : ""
          }
          ${c.note ? `<p><code>${escXml(c.note)}</code></p>` : ""}
        </article>`;
          })
          .join("\n        ")}
      </div>
    </section>`
        : ""
    }

    ${
      page.ledger?.length
        ? `<section>
      <div class="section-head">
        <h2>${escXml(page.ledgerHeading || "Verification Ledger")}</h2>
        ${page.ledgerMeta ? `<span class="section-meta">${escXml(page.ledgerMeta)}</span>` : ""}
      </div>
      <div class="ledger-list">
        ${page.ledger
          .map((item) => {
            const tone = item.tone ?? "default";
            return `<article class="ledger-entry tone-${tone}">
          <div class="ledger-head">
            <span class="ledger-index">${escXml(item.index)}</span>
            <span class="ledger-title">${escXml(item.title)}</span>
            ${item.kind ? `<span class="ledger-kind">${escXml(item.kind)}</span>` : ""}
          </div>
          ${item.statement ? `<pre class="ledger-code">${escXml(item.statement)}</pre>` : ""}
          ${
            item.given?.length
              ? `<div class="ledger-row"><span class="ledger-key">Given</span>${item.given.map((g) => `<code>${escXml(g)}</code>`).join(" ")}</div>`
              : ""
          }
          ${
            item.uses?.length
              ? `<div class="ledger-row"><span class="ledger-key">Uses</span>${item.uses.map((u) => `<code>${escXml(u)}</code>`).join(" ")}</div>`
              : ""
          }
          ${item.note ? `<p>${escXml(item.note)}</p>` : ""}
          ${
            item.tactics?.length
              ? `<details class="ledger-details"><summary>Tactics (${item.tactics.length} step${item.tactics.length === 1 ? "" : "s"})</summary><pre class="ledger-code">${escXml(item.tactics.join("\n"))}</pre></details>`
              : ""
          }
        </article>`;
          })
          .join("\n        ")}
      </div>
    </section>`
        : ""
    }

    ${
      page.notes?.length
        ? `<section>
      <div class="card">
        <div class="card-header">
          <span class="card-dot muted"></span>
          <h3>${escXml(page.notesHeading || "Scope & Verification Notes")}</h3>
        </div>
        <ul>
          ${page.notes.map((n) => `<li>${escXml(n)}</li>`).join("\n          ")}
        </ul>
      </div>
    </section>`
        : ""
    }

    <details>
      <summary>${escXml(page.transitionsHeading || "Full edge labels & node index")}</summary>
      <table>
        <thead>
          <tr><th>Section</th><th>From</th><th>Edge / Relation</th><th>To</th></tr>
        </thead>
        <tbody>
          ${page.sections
            .flatMap((sec) => {
              const nameOf = new Map(sec.nodes.map((n) => [n.id, n.label]));
              return sec.edges.map(
                (e) =>
                  `<tr><td>${escXml(sec.title || sec.id)}</td><td>${escXml(nameOf.get(e.from) ?? e.from)}</td><td><code>${escXml(e.label || "→")}</code></td><td>${escXml(nameOf.get(e.to) ?? e.to)}</td></tr>`,
              );
            })
            .join("\n          ")}
        </tbody>
      </table>
    </details>

    <footer class="footer">
      <span>${escXml(page.footerLeft)}</span>
      <span>${escXml(page.footerRight)}</span>
    </footer>
  </main>
  <script>
    for (const svg of document.querySelectorAll('.diagram-container svg')) {
      const nodes = [...svg.querySelectorAll('.node')];
      const edges = [...svg.querySelectorAll('.edge')];
      const labels = [...svg.querySelectorAll('.edge-label')];
      const clear = () => {
        svg.classList.remove('is-hovering');
        for (const el of [...nodes, ...edges, ...labels]) el.classList.remove('is-dim');
      };
      for (const n of nodes) {
        n.addEventListener('mouseenter', () => {
          const id = n.getAttribute('data-id');
          if (!id) return;
          const related = new Set([id]);
          for (const e of edges) {
            const f = e.getAttribute('data-from');
            const t = e.getAttribute('data-to');
            if (f === id || t === id) {
              if (f) related.add(f);
              if (t) related.add(t);
            }
          }
          svg.classList.add('is-hovering');
          for (const other of nodes) {
            other.classList.toggle('is-dim', !related.has(other.getAttribute('data-id')));
          }
          for (const el of [...edges, ...labels]) {
            const f = el.getAttribute('data-from');
            const t = el.getAttribute('data-to');
            el.classList.toggle('is-dim', f !== id && t !== id);
          }
        });
        n.addEventListener('mouseleave', clear);
      }
    }
  </script>
</body>
</html>
`;
}
