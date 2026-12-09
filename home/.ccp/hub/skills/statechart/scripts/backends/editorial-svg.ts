export type EditorialTone = "default" | "muted" | "focal" | "warn" | "link" | "closed";

export type EditorialNode = {
  id: string;
  label: string;
  sublabel?: string;
  sublabelLines?: string[];
  tag?: string;
  badges?: string[];
  tone?: EditorialTone;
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

export type EditorialSection = {
  id: string;
  title?: string;
  subtitle?: string;
  direction: "LR" | "TD";
  nodes: EditorialNode[];
  edges: EditorialEdge[];
  legend: { label: string; tone: EditorialTone; dashed?: boolean; dotted?: boolean }[];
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
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
};

type EdgeRoute = {
  edge: EditorialEdge;
  shortLabel: string | undefined;
  pts: { x: number; y: number }[];
  pathD: string;
  segments: Seg[];
  labelBox?: { x: number; y: number; w: number; h: number; tx: number; ty: number; bg: string };
};

const TONES: Record<
  EditorialTone,
  { fill: string; stroke: string; text: string; tagStroke: string; cssClass: string }
> = {
  default: {
    fill: "#ffffff",
    stroke: "#2d3142",
    text: "#2d3142",
    tagStroke: "rgba(45,49,66,0.38)",
    cssClass: "tone-default",
  },
  muted: {
    fill: "#f5f5f5",
    stroke: "#4f5d75",
    text: "#2d3142",
    tagStroke: "rgba(79,93,117,0.45)",
    cssClass: "tone-muted",
  },
  focal: {
    fill: "rgba(191,69,32,0.08)",
    stroke: "#bf4520",
    text: "#bf4520",
    tagStroke: "rgba(191,69,32,0.45)",
    cssClass: "tone-focal",
  },
  warn: {
    fill: "rgba(232,115,12,0.08)",
    stroke: "#b85a06",
    text: "#b85a06",
    tagStroke: "rgba(184,90,6,0.45)",
    cssClass: "tone-warn",
  },
  link: {
    fill: "rgba(46,90,168,0.07)",
    stroke: "#2e5aa8",
    text: "#2e5aa8",
    tagStroke: "rgba(46,90,168,0.45)",
    cssClass: "tone-link",
  },
  closed: {
    fill: "rgba(34,153,84,0.08)",
    stroke: "#145a32",
    text: "#145a32",
    tagStroke: "rgba(20,90,50,0.45)",
    cssClass: "tone-closed",
  },
};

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
  return mono ? 0.62 : 0.6;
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
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (next.length <= maxChars || !cur) {
      cur = next;
    } else {
      lines.push(cur);
      cur = w;
      if (lines.length === maxLines - 1) {
        const rest = words.slice(words.indexOf(w)).join(" ");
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

function shortenArrowLabel(raw: string | undefined, badges?: string[]): string | undefined {
  const clean = (raw ?? "").replace(/\s+/g, " ").trim().toUpperCase();
  const prefix = badges?.length ? `${badges.join(",")} · ` : "";
  if (!clean && !prefix) return undefined;
  const full = prefix ? `${prefix}${clean || "STEP"}` : clean;
  if (full.length <= 22) return full;
  return `${full.slice(0, 21)}…`;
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

function orthoPath(points: { x: number; y: number }[], radius = 8): string {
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

function assignRanks(
  nodes: EditorialNode[],
  edges: EditorialEdge[],
  direction: "LR" | "TD",
): Map<string, number> {
  const rank = new Map<string, number>();
  const adj = new Map<string, string[]>();
  const indeg = new Map<string, number>();
  for (const n of nodes) {
    adj.set(n.id, []);
    indeg.set(n.id, 0);
  }
  for (const e of edges) {
    if (e.from === e.to) continue;
    adj.get(e.from)?.push(e.to);
    indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);
  }

  if (direction === "TD") {
    // Longest-path DAG ranking (cycles guarded by visit count)
    const queue: string[] = [];
    for (const n of nodes) {
      if ((indeg.get(n.id) ?? 0) === 0) {
        rank.set(n.id, 0);
        queue.push(n.id);
      }
    }
    if (!queue.length && nodes.length) {
      rank.set(nodes[0].id, 0);
      queue.push(nodes[0].id);
    }
    let steps = 0;
    const limit = Math.max(100, nodes.length * nodes.length);
    for (let i = 0; i < queue.length && steps < limit; i++) {
      const u = queue[i];
      const ru = rank.get(u) ?? 0;
      for (const v of adj.get(u) ?? []) {
        steps++;
        const nextR = ru + 1;
        if ((rank.get(v) ?? -1) < nextR && nextR < nodes.length + 2) {
          rank.set(v, nextR);
          queue.push(v);
        }
      }
    }
  } else {
    // BFS shortest-distance rank from start nodes (falls back to zero-indegree)
    const queue: string[] = [];
    for (const n of nodes) {
      if (n.start) {
        rank.set(n.id, 0);
        queue.push(n.id);
      }
    }
    if (!queue.length) {
      for (const n of nodes) {
        if ((indeg.get(n.id) ?? 0) === 0) {
          rank.set(n.id, 0);
          queue.push(n.id);
        }
      }
    }
    if (!queue.length && nodes.length) {
      rank.set(nodes[0].id, 0);
      queue.push(nodes[0].id);
    }
    for (let i = 0; i < queue.length; i++) {
      const u = queue[i];
      const ru = rank.get(u) ?? 0;
      for (const v of adj.get(u) ?? []) {
        if (!rank.has(v)) {
          rank.set(v, ru + 1);
          queue.push(v);
        }
      }
    }
  }

  for (const n of nodes) {
    if (!rank.has(n.id)) rank.set(n.id, 0);
  }
  return rank;
}

function buildSectionSvg(
  section: EditorialSection,
  sectionIndex: number,
  slugPrefix: string,
): { svg: string; width: number; height: number } {
  const dir = section.direction;
  const ranks = assignRanks(section.nodes, section.edges, dir);

  const nodeMap = new Map<string, LayoutNode>();
  const outDeg = new Map<string, number>();
  const inDeg = new Map<string, number>();
  for (const n of section.nodes) {
    if (n.start) inDeg.set(n.id, (inDeg.get(n.id) ?? 0) + 1);
  }
  for (const e of section.edges) {
    if (e.from === e.to) continue;
    outDeg.set(e.from, (outDeg.get(e.from) ?? 0) + 1);
    inDeg.set(e.to, (inDeg.get(e.to) ?? 0) + 1);
  }

  for (const n of section.nodes) {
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
    const maxTitleW = Math.max(...titleLines.map((l) => textWidth(l, 12, false, 0)));
    const maxSubW = subLines.length
      ? Math.max(...subLines.map((l) => textWidth(l, 9, true, 0)))
      : 0;
    const tagW = n.tag ? ceil4(textWidth(n.tag, 7, true, 0.08) + 10) : 0;
    const badgeWidths = (n.badges ?? []).map((b) => Math.max(20, ceil4(textWidth(b, 7, true, 0.06) + 8)));
    const totalBadgesW = badgeWidths.reduce((s, bw) => s + bw, 0) + Math.max(0, badgeWidths.length - 1) * 4;
    const hasHeaderStrip = Boolean(n.tag || badgeWidths.length);
    const headerW =
      (tagW ? tagW + 8 : 0) +
      (totalBadgesW ? totalBadgesW + (tagW ? 10 : 8) : 0) +
      8;
    const endPad = n.end ? 22 : 0;
    const portsNeeded = Math.max(outDeg.get(n.id) ?? 0, inDeg.get(n.id) ?? 0);

    let w = ceil4(Math.max(132, maxTitleW + 28 + endPad, maxSubW + 26, headerW + endPad));
    let h = ceil4(
      22 +
        titleLines.length * 16 +
        (subLines.length ? subLines.length * 13 + 3 : 0) +
        (hasHeaderStrip ? 18 : 0),
    );
    h = Math.max(48, h);

    if (dir === "LR") {
      h = Math.max(h, ceil4(24 + Math.max(0, portsNeeded - 1) * 14));
    } else {
      w = Math.max(w, ceil4(24 + Math.max(0, portsNeeded - 1) * 16));
    }

    const ln: LayoutNode = {
      ...n,
      titleLines,
      subLines,
      rank: ranks.get(n.id) ?? 0,
      x: 0,
      y: 0,
      w,
      h,
      cx: 0,
      cy: 0,
    };
    nodeMap.set(n.id, ln);
  }

  const maxRank = Math.max(0, ...[...nodeMap.values()].map((n) => n.rank));
  const byRank: LayoutNode[][] = Array.from({ length: maxRank + 1 }, () => []);
  for (const n of nodeMap.values()) byRank[n.rank].push(n);

  // Order within each rank grouping same zones together, then 2 barycenter passes
  const zoneOrder = new Map<string, number>();
  for (const n of section.nodes) {
    const zk = n.zone ?? "";
    if (!zoneOrder.has(zk)) zoneOrder.set(zk, zoneOrder.size);
  }
  for (const list of byRank) {
    list.sort((a, b) => {
      const za = zoneOrder.get(a.zone ?? "") ?? 0;
      const zb = zoneOrder.get(b.zone ?? "") ?? 0;
      if (za !== zb) return za - zb;
      return (a.start ? -1 : 0) - (b.start ? -1 : 0);
    });
  }

  const orderPos = new Map<string, number>();
  const syncPos = () => {
    for (const list of byRank) {
      list.forEach((n, i) => orderPos.set(n.id, i));
    }
  };
  syncPos();

  for (let pass = 0; pass < 2; pass++) {
    for (let r = 1; r <= maxRank; r++) {
      byRank[r].sort((a, b) => {
        const za = zoneOrder.get(a.zone ?? "") ?? 0;
        const zb = zoneOrder.get(b.zone ?? "") ?? 0;
        if (za !== zb) return za - zb;
        const avg = (id: string) => {
          const preds = section.edges.filter((e) => e.to === id && (ranks.get(e.from) ?? 0) < r);
          if (!preds.length) return orderPos.get(id) ?? 0;
          return preds.reduce((s, e) => s + (orderPos.get(e.from) ?? 0), 0) / preds.length;
        };
        return avg(a.id) - avg(b.id);
      });
    }
    syncPos();
  }

  // Classify edges:
  // - self: u == v
  // - adjacent: v.rank == u.rank + 1 (forward step through gutter u.rank)
  // - revAdjacent (LR only): v.rank == u.rank - 1 (routes directly through gutter v.rank without outer bus)
  // - bus: skip-rank, multi-rank back-edge, or same-rank edge
  type ClassEdge = {
    edge: EditorialEdge;
    u: LayoutNode;
    v: LayoutNode;
    kind: "self" | "adjacent" | "revAdjacent" | "bus";
    busSide?: "top" | "bottom" | "left" | "right";
    busLane?: number;
  };
  const classEdges: ClassEdge[] = [];
  let topBusCount = 0;
  let bottomBusCount = 0;
  let leftBusCount = 0;
  let rightBusCount = 0;

  for (const edge of section.edges) {
    const u = nodeMap.get(edge.from);
    const v = nodeMap.get(edge.to);
    if (!u || !v) continue;
    if (u.id === v.id) {
      classEdges.push({ edge, u, v, kind: "self" });
    } else if (v.rank === u.rank + 1) {
      classEdges.push({ edge, u, v, kind: "adjacent" });
    } else if (dir === "LR" && v.rank === u.rank - 1) {
      classEdges.push({ edge, u, v, kind: "revAdjacent" });
    } else {
      if (dir === "LR") {
        // Alternate / route skip-rank and distant back-edges to top or bottom bus
        const idx = topBusCount + bottomBusCount;
        const busSide = idx % 2 === 0 ? "top" : "bottom";
        const busLane = busSide === "top" ? topBusCount++ : bottomBusCount++;
        classEdges.push({ edge, u, v, kind: "bus", busSide, busLane });
      } else {
        const idx = leftBusCount + rightBusCount;
        const busSide = idx % 2 === 0 ? "right" : "left";
        const busLane = busSide === "right" ? rightBusCount++ : leftBusCount++;
        classEdges.push({ edge, u, v, kind: "bus", busSide, busLane });
      }
    }
  }

  // Compute gutter lane counts between each rank r and r+1 (plus outer gutters for rank 0 and maxRank)
  const gutterLanes = new Map<number, number>();
  for (let r = -1; r <= maxRank; r++) gutterLanes.set(r, 0);
  for (const ce of classEdges) {
    if (ce.kind === "adjacent") {
      gutterLanes.set(ce.u.rank, (gutterLanes.get(ce.u.rank) ?? 0) + 1);
    } else if (ce.kind === "revAdjacent") {
      gutterLanes.set(ce.v.rank, (gutterLanes.get(ce.v.rank) ?? 0) + 1);
    } else if (ce.kind === "bus") {
      const gOut = dir === "LR" && ce.v.rank <= ce.u.rank ? ce.u.rank - 1 : ce.u.rank;
      const gIn = ce.v.rank - 1;
      gutterLanes.set(gOut, (gutterLanes.get(gOut) ?? 0) + 1);
      gutterLanes.set(gIn, (gutterLanes.get(gIn) ?? 0) + 1);
    }
  }

  const gutterSize = (r: number) => {
    const n = gutterLanes.get(r) ?? 0;
    if (r < 0 || r >= maxRank) {
      return n > 0 ? Math.max(48, ceil4(n * 12 + 28)) : 32;
    }
    if (dir === "LR") return Math.max(84, ceil4(n * 10 + 44));
    return Math.max(76, ceil4(n * 10 + 40));
  };

  // Initial coordinate placement on 4px grid
  const startCount = [...nodeMap.values()].filter((n) => n.start).length;
  const selfLoopCount = classEdges.filter((ce) => ce.kind === "self").length;
  const busSpacing = 20;
  const topBusBand = dir === "LR" ? Math.max(selfLoopCount ? 44 : 0, topBusCount * busSpacing) : 0;
  const bottomBusBand = dir === "LR" ? bottomBusCount * busSpacing : 0;
  const leftBusBand = dir === "TD" ? leftBusCount * busSpacing : 0;
  const rightBusBand = dir === "TD" ? rightBusCount * busSpacing : 0;

  const hasZones = [...nodeMap.values()].some((n) => n.zone);
  const marginX = 32;
  const marginTop = 32;
  const legendHeight = section.legend.length ? 64 : 24;

  const contentLeft =
    marginX +
    leftBusBand +
    (dir === "LR" && startCount ? 32 : 0) +
    (dir === "LR" ? Math.max(0, gutterSize(-1) - 32) : 0) +
    (hasZones ? 16 : 0);
  const contentTop = marginTop + topBusBand + (hasZones ? 28 : 0);

  if (dir === "LR") {
    let x = contentLeft;
    const rankMaxW: number[] = byRank.map((list) =>
      Math.max(136, ...list.map((n) => n.w)),
    );
    const rankHeights: number[] = byRank.map((list) => {
      let total = 0;
      for (let i = 0; i < list.length; i++) {
        const extraZone = i > 0 && list[i].zone !== list[i - 1].zone ? 24 : 0;
        total += list[i].h + (i > 0 ? 32 + extraZone : 0);
      }
      return total;
    });
    const maxColH = Math.max(80, ...rankHeights);

    for (let r = 0; r <= maxRank; r++) {
      const list = byRank[r];
      let y = ceil4(contentTop + Math.max(0, (maxColH - rankHeights[r]) / 2));
      for (let i = 0; i < list.length; i++) {
        if (i > 0) y += 32 + (list[i].zone !== list[i - 1].zone ? 24 : 0);
        const n = list[i];
        n.x = x + ceil4((rankMaxW[r] - n.w) / 2);
        n.y = y;
        n.cx = n.x + round4(n.w / 2);
        n.cy = n.y + round4(n.h / 2);
        y += n.h;
      }
      x += rankMaxW[r] + gutterSize(r);
    }
  } else {
    let y = contentTop;
    const rankMaxH: number[] = byRank.map((list) => Math.max(48, ...list.map((n) => n.h)));
    const rankWidths: number[] = byRank.map((list) => {
      let total = 0;
      for (let i = 0; i < list.length; i++) {
        const extraZone = i > 0 && list[i].zone !== list[i - 1].zone ? 28 : 0;
        total += list[i].w + (i > 0 ? 32 + extraZone : 0);
      }
      return total;
    });
    const maxRowW = Math.max(240, ...rankWidths);

    for (let r = 0; r <= maxRank; r++) {
      const list = byRank[r];
      let x = ceil4(contentLeft + Math.max(0, (maxRowW - rankWidths[r]) / 2));
      for (let i = 0; i < list.length; i++) {
        if (i > 0) x += 32 + (list[i].zone !== list[i - 1].zone ? 28 : 0);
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

  // Compute safe zone frames (only emit when bounding box does not overlap another zone or enclose a foreign node)
  const zoneFrames: { title: string; rect: Rect }[] = [];
  if (hasZones) {
    const byZone = new Map<string, LayoutNode[]>();
    for (const n of nodeMap.values()) {
      if (!n.zone) continue;
      let arr = byZone.get(n.zone);
      if (!arr) byZone.set(n.zone, (arr = []));
      arr.push(n);
    }
    for (const [zTitle, members] of byZone) {
      const minX = Math.min(...members.map((m) => m.x)) - 16;
      const minY = Math.min(...members.map((m) => m.y)) - 32;
      const maxX = Math.max(...members.map((m) => m.x + m.w)) + 16;
      const maxY = Math.max(...members.map((m) => m.y + m.h)) + 16;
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

  // Allocate port positions along each (nodeId, side)
  type PortReq =
    | { kind: "edge"; ce: ClassEdge; role: "from" | "to"; side: Side; peerPos: number }
    | { kind: "start"; node: LayoutNode; side: Side; peerPos: number };
  const portGroups = new Map<string, PortReq[]>();
  const addPortReq = (nodeId: string, req: PortReq) => {
    const key = `${nodeId}:${req.side}`;
    let arr = portGroups.get(key);
    if (!arr) portGroups.set(key, (arr = []));
    arr.push(req);
  };

  for (const n of nodeMap.values()) {
    if (!n.start) continue;
    if (dir === "LR") {
      addPortReq(n.id, { kind: "start", node: n, side: "left", peerPos: n.cy });
    } else {
      addPortReq(n.id, { kind: "start", node: n, side: "top", peerPos: n.cx });
    }
  }

  for (let edgeIdx = 0; edgeIdx < classEdges.length; edgeIdx++) {
    const ce = classEdges[edgeIdx];
    if (ce.kind === "self") continue;
    if (dir === "LR") {
      if (ce.kind === "revAdjacent") {
        addPortReq(ce.u.id, { kind: "edge", ce, role: "from", side: "left", peerPos: ce.v.cy });
        addPortReq(ce.v.id, { kind: "edge", ce, role: "to", side: "right", peerPos: ce.u.cy });
      } else {
        const exitSide: Side = ce.kind === "bus" && ce.v.rank <= ce.u.rank ? "left" : "right";
        const enterSide: Side = "left";
        addPortReq(ce.u.id, { kind: "edge", ce, role: "from", side: exitSide, peerPos: ce.v.cy });
        addPortReq(ce.v.id, { kind: "edge", ce, role: "to", side: enterSide, peerPos: ce.u.cy });
      }
    } else {
      const exitSide: Side = "bottom";
      const enterSide: Side = "top";
      addPortReq(ce.u.id, { kind: "edge", ce, role: "from", side: exitSide, peerPos: ce.v.cx });
      addPortReq(ce.v.id, { kind: "edge", ce, role: "to", side: enterSide, peerPos: ce.u.cx });
    }
  }

  const edgeIndexMap = new Map<ClassEdge, number>();
  classEdges.forEach((ce, idx) => edgeIndexMap.set(ce, idx));

  const portKey = (req: PortReq): string =>
    req.kind === "start"
      ? `start:${req.node.id}`
      : `${req.ce.u.id}->${req.ce.v.id}:${req.role}:${edgeIndexMap.get(req.ce)}`;

  const portCoord = new Map<string, { x: number; y: number }>();
  for (const [key, reqs] of portGroups) {
    const [nodeId, side] = key.split(":") as [string, Side];
    const node = nodeMap.get(nodeId)!;
    reqs.sort((a, b) => a.peerPos - b.peerPos);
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

  // Allocate gutter vertical/horizontal lane offsets and route connectors
  const gutterUsed = new Map<number, number>();
  const nextGutterLane = (r: number) => {
    const c = gutterUsed.get(r) ?? 0;
    gutterUsed.set(r, c + 1);
    return c;
  };

  // Precompute rank edge boundaries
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

  const laneX = (r: number, lane: number) => {
    const total = Math.max(1, gutterLanes.get(r) ?? 1);
    const gLeft =
      r < 0
        ? (rankLeftEdge.get(0) ?? boxMinX) - gutterSize(r) + 16
        : (rankRightEdge.get(r) ?? boxMaxX) + 16;
    const gRight =
      r >= maxRank
        ? (rankRightEdge.get(maxRank) ?? boxMaxX) + gutterSize(r) - 16
        : (rankLeftEdge.get(r + 1) ?? boxMinX) - 16;
    return round4(gLeft + (Math.max(16, gRight - gLeft) * (lane + 1)) / (total + 1));
  };

  const laneY = (r: number, lane: number) => {
    const total = Math.max(1, gutterLanes.get(r) ?? 1);
    const gTop =
      r < 0
        ? (rankTopEdge.get(0) ?? boxMinY) - gutterSize(r) + 16
        : (rankBottomEdge.get(r) ?? boxMaxY) + 16;
    const gBot =
      r >= maxRank
        ? (rankBottomEdge.get(maxRank) ?? boxMaxY) + gutterSize(r) - 16
        : (rankTopEdge.get(r + 1) ?? boxMinY) - 16;
    return round4(gTop + (Math.max(16, gBot - gTop) * (lane + 1)) / (total + 1));
  };

  const routes: EdgeRoute[] = [];
  const allPlacedSegs: Seg[] = [];

  for (let edgeIdx = 0; edgeIdx < classEdges.length; edgeIdx++) {
    const ce = classEdges[edgeIdx];
    const shortLabel = shortenArrowLabel(ce.edge.label, ce.edge.badges);

    if (ce.kind === "self") {
      const x1 = ce.u.cx - 16;
      const x2 = ce.u.cx + 16;
      const yTop = ce.u.y - 20;
      const pts = [
        { x: x1, y: ce.u.y },
        { x: x1, y: yTop },
        { x: x2, y: yTop },
        { x: x2, y: ce.u.y },
      ];
      const segs = segmentsOf(pts);
      allPlacedSegs.push(...segs);
      routes.push({ edge: ce.edge, shortLabel, pts, pathD: "", segments: segs });
      continue;
    }

    const pFrom = portCoord.get(`${ce.u.id}->${ce.v.id}:from:${edgeIdx}`)!;
    const pTo = portCoord.get(`${ce.u.id}->${ce.v.id}:to:${edgeIdx}`)!;
    let pts: { x: number; y: number }[];

    if (ce.kind === "adjacent") {
      if (dir === "LR") {
        if (pFrom.y === pTo.y) {
          pts = [pFrom, pTo];
        } else {
          const gx = laneX(ce.u.rank, nextGutterLane(ce.u.rank));
          pts = [pFrom, { x: gx, y: pFrom.y }, { x: gx, y: pTo.y }, pTo];
        }
      } else {
        if (pFrom.x === pTo.x) {
          pts = [pFrom, pTo];
        } else {
          const gy = laneY(ce.u.rank, nextGutterLane(ce.u.rank));
          pts = [pFrom, { x: pFrom.x, y: gy }, { x: pTo.x, y: gy }, pTo];
        }
      }
    } else if (ce.kind === "revAdjacent") {
      // One-rank backward edge in LR routes purely inside gutter v.rank
      const g = ce.v.rank;
      const gx = laneX(g, nextGutterLane(g));
      if (pFrom.y === pTo.y) {
        pts = [pFrom, pTo];
      } else {
        pts = [pFrom, { x: gx, y: pFrom.y }, { x: gx, y: pTo.y }, pTo];
      }
    } else {
      // Skip-rank or multi-rank back-edge via outer bus
      const laneIdx = ce.busLane ?? 0;
      if (dir === "LR") {
        const gOutIdx = ce.v.rank <= ce.u.rank ? ce.u.rank - 1 : ce.u.rank;
        const gInIdx = ce.v.rank - 1;
        const gxOut = laneX(gOutIdx, nextGutterLane(gOutIdx));
        const gxIn = laneX(gInIdx, nextGutterLane(gInIdx));
        const yBus = round4(
          ce.busSide === "top"
            ? boxMinY - 20 - laneIdx * busSpacing
            : boxMaxY + 20 + laneIdx * busSpacing,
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
        const gOutIdx = ce.u.rank;
        const gInIdx = ce.v.rank - 1;
        const gyOut = laneY(gOutIdx, nextGutterLane(gOutIdx));
        const gyIn = laneY(gInIdx, nextGutterLane(gInIdx));
        const xBus = round4(
          ce.busSide === "left"
            ? boxMinX - 20 - laneIdx * busSpacing
            : boxMaxX + 20 + laneIdx * busSpacing,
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
    }

    const segs = segmentsOf(pts);
    allPlacedSegs.push(...segs);
    routes.push({ edge: ce.edge, shortLabel, pts, pathD: "", segments: segs });
  }

  // Final SVG bounds (incorporating bus lines + 40px outer padding + bottom legend)
  const allSegXs = allPlacedSegs.flatMap((s) => [s.x1, s.x2]);
  const allSegYs = allPlacedSegs.flatMap((s) => [s.y1, s.y2]);
  const minAllX = Math.min(boxMinX, ...(allSegXs.length ? allSegXs : [boxMinX]));
  const minAllY = Math.min(boxMinY, ...(allSegYs.length ? allSegYs : [boxMinY]));
  const maxAllX = Math.max(boxMaxX, ...(allSegXs.length ? allSegXs : [boxMaxX]));
  const maxAllY = Math.max(boxMaxY, ...(allSegYs.length ? allSegYs : [boxMaxY]));

  const shiftX = ceil4(44 - minAllX);
  const shiftY = ceil4(36 - minAllY);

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
    r.pathD = orthoPath(r.pts);
  }

  const svgW = Math.max(760, ceil4(maxAllX + shiftX + 36));
  const contentBottom = ceil4(maxAllY + shiftY + 24);
  const svgH = contentBottom + legendHeight;

  // Place non-overlapping arrow label masks
  const placedMasks: Rect[] = [];
  const allNodeRects: Rect[] = allNodes.map((n) => ({ x: n.x, y: n.y, w: n.w, h: n.h }));
  const zoneHeaderRects: Rect[] = zoneFrames.map((z) => ({
    x: z.rect.x,
    y: z.rect.y,
    w: textWidth(z.title.toUpperCase(), 8, true, 0.16) + 28,
    h: 24,
  }));

  for (const r of routes) {
    if (!r.shortLabel) continue;
    const mw = Math.max(24, ceil4(textWidth(r.shortLabel, 8, true, 0.06) + 12));
    const mh = 12;

    // Prefer longest horizontal segment, then longest vertical segment
    const sortedSegs = [...r.segments].sort((a, b) => {
      const ha = a.y1 === a.y2 ? 1 : 0;
      const hb = b.y1 === b.y2 ? 1 : 0;
      if (ha !== hb) return hb - ha;
      return Math.hypot(b.x2 - b.x1, b.y2 - b.y1) - Math.hypot(a.x2 - a.x1, a.y2 - a.y1);
    });

    for (const seg of sortedSegs) {
      const len = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
      if (len < 28) continue;
      const candidates: Rect[] = [];
      const fracs = [0.5, 0.35, 0.65, 0.25, 0.75];
      if (seg.y1 === seg.y2) {
        for (const t of fracs) {
          const ax = round4(seg.x1 + (seg.x2 - seg.x1) * t);
          candidates.push(
            { x: round4(ax - mw / 2), y: seg.y1 - 20, w: mw, h: mh },
            { x: round4(ax - mw / 2), y: seg.y1 + 8, w: mw, h: mh },
          );
        }
      } else {
        for (const t of fracs) {
          const ay = round4(seg.y1 + (seg.y2 - seg.y1) * t);
          candidates.push(
            { x: seg.x1 + 8, y: round4(ay - mh / 2), w: mw, h: mh },
            { x: seg.x1 - mw - 8, y: round4(ay - mh / 2), w: mw, h: mh },
          );
        }
      }

      let chosen: Rect | undefined;
      for (const cand of candidates) {
        if (cand.x < 8 || cand.y < 8 || cand.x + cand.w > svgW - 8 || cand.y + cand.h > contentBottom - 4) {
          continue;
        }
        if (allNodeRects.some((nr) => rectsOverlap(cand, nr, 4))) continue;
        if (zoneHeaderRects.some((zh) => rectsOverlap(cand, zh, 2))) continue;
        if (placedMasks.some((pm) => rectsOverlap(cand, pm, 4))) continue;
        if (
          routes.some((other) =>
            other.segments.some((os) => segIntersectsRect(os, cand, 3)),
          )
        ) {
          continue;
        }
        chosen = cand;
        break;
      }
      if (chosen) {
        placedMasks.push(chosen);
        const insideZone = zoneFrames.some(
          (z) =>
            chosen!.x >= z.rect.x &&
            chosen!.y >= z.rect.y &&
            chosen!.x + chosen!.w <= z.rect.x + z.rect.w &&
            chosen!.y + chosen!.h <= z.rect.y + z.rect.h,
        );
        r.labelBox = {
          ...chosen,
          tx: round4(chosen.x + chosen.w / 2),
          ty: chosen.y + 9,
          bg: insideZone ? "#ececec" : "#f5f5f5",
        };
        break;
      }
    }
  }

  // Render SVG string
  const titleId = `${slugPrefix}-${sectionIndex}-title`;
  const descId = `${slugPrefix}-${sectionIndex}-desc`;
  const mPrefix = `${slugPrefix}-${sectionIndex}-`;

  const out: string[] = [];
  out.push(
    `<svg viewBox="0 0 ${svgW} ${svgH}" style="min-width:${svgW}px" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${titleId} ${descId}">`,
  );
  out.push(`<title id="${titleId}">${escXml(section.title || "Statechart diagram")}</title>`);
  out.push(
    `<desc id="${descId}">${escXml(section.subtitle || "Orthogonal editorial diagram generated directly from the verified IR.")}</desc>`,
  );
  out.push(`<defs>`);
  out.push(
    `  <marker id="${mPrefix}arrow" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#4f5d75"/></marker>`,
  );
  out.push(
    `  <marker id="${mPrefix}arrow-focal" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#bf4520"/></marker>`,
  );
  out.push(
    `  <marker id="${mPrefix}arrow-link" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#2e5aa8"/></marker>`,
  );
  out.push(
    `  <marker id="${mPrefix}arrow-warn" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto"><polygon points="0 0, 8 3, 0 6" fill="#b85a06"/></marker>`,
  );
  out.push(`</defs>`);
  out.push(`<rect class="svg-paper" width="100%" height="100%" fill="#f5f5f5"/>`);

  // Zone frames
  for (const z of zoneFrames) {
    out.push(
      `<g class="zone-frame"><rect x="${z.rect.x}" y="${z.rect.y}" width="${z.rect.w}" height="${z.rect.h}" rx="6" fill="#ececec" stroke="rgba(45,49,66,0.14)" stroke-width="1"/><text x="${z.rect.x + 12}" y="${z.rect.y + 16}" fill="#5a6580" font-size="8" font-weight="500" font-family="'Geist Mono', ui-monospace, Menlo, monospace" letter-spacing="0.14em">${escXml(z.title.toUpperCase())}</text></g>`,
    );
  }

  // Start dots
  for (const n of allNodes) {
    if (!n.start) continue;
    const pt = portCoord.get(`start:${n.id}`);
    if (dir === "LR") {
      const sy = pt ? pt.y + shiftY : n.cy;
      const sx = n.x - 24;
      out.push(
        `<line x1="${sx + 6}" y1="${sy}" x2="${n.x}" y2="${sy}" stroke="#4f5d75" stroke-width="1.2" marker-end="url(#${mPrefix}arrow)"/>`,
      );
      out.push(`<circle cx="${sx}" cy="${sy}" r="6" fill="#2d3142"/>`);
    } else {
      const sx = pt ? pt.x + shiftX : n.cx;
      const sy = n.y - 20;
      out.push(
        `<line x1="${sx}" y1="${sy + 6}" x2="${sx}" y2="${n.y}" stroke="#4f5d75" stroke-width="1.2" marker-end="url(#${mPrefix}arrow)"/>`,
      );
      out.push(`<circle cx="${sx}" cy="${sy}" r="6" fill="#2d3142"/>`);
    }
  }

  // Connectors (drawn before nodes)
  for (const r of routes) {
    const tone = r.edge.tone ?? "muted";
    const stroke =
      tone === "focal"
        ? "#bf4520"
        : tone === "link"
          ? "#2e5aa8"
          : tone === "warn"
            ? "#b85a06"
            : "#4f5d75";
    const marker =
      tone === "focal"
        ? `${mPrefix}arrow-focal`
        : tone === "link"
          ? `${mPrefix}arrow-link`
          : tone === "warn"
            ? `${mPrefix}arrow-warn`
            : `${mPrefix}arrow`;
    const sw = r.edge.thick ? "2.0" : tone === "focal" ? "1.4" : "1.2";
    const dash = r.edge.dotted
      ? ` stroke-dasharray="3,3"`
      : r.edge.dashed
        ? ` stroke-dasharray="5,4"`
        : "";
    const rulesAttr = r.edge.rules?.length ? ` data-rules="${escXml(r.edge.rules.join(","))}"` : "";
    const tip = r.edge.label ? `<title>${escXml(r.edge.label)}</title>` : "";
    out.push(
      `<g class="edge ${TONES[tone].cssClass}"${rulesAttr}>${tip}<path d="${r.pathD}" fill="none" stroke="${stroke}" stroke-width="${sw}"${dash} marker-end="url(#${marker})"/></g>`,
    );
  }

  // Arrow labels
  for (const r of routes) {
    if (!r.shortLabel || !r.labelBox) continue;
    const lb = r.labelBox;
    const tone = r.edge.tone ?? "muted";
    const textFill = tone === "focal" ? "#bf4520" : tone === "link" ? "#2e5aa8" : "#5a6580";
    out.push(
      `<g class="edge-label"><rect x="${lb.x}" y="${lb.y}" width="${lb.w}" height="${lb.h}" rx="2" fill="${lb.bg}"/><text x="${lb.tx}" y="${lb.ty}" fill="${textFill}" font-size="8" font-family="'Geist Mono', ui-monospace, Menlo, monospace" text-anchor="middle" letter-spacing="0.06em">${escXml(r.shortLabel)}</text></g>`,
    );
  }

  // Nodes
  for (const n of allNodes) {
    const tone = n.tone ?? "default";
    const t = TONES[tone];
    const dash = n.dotted ? ` stroke-dasharray="3,3"` : n.dashed ? ` stroke-dasharray="5,4"` : "";
    const sw = tone === "focal" || tone === "warn" ? "1.5" : "1";
    const rulesAttr = n.rules?.length ? ` data-rules="${escXml(n.rules.join(","))}"` : "";

    out.push(`<g class="node ${t.cssClass}"${rulesAttr}>`);
    if (n.detail || n.label) {
      out.push(`  <title>${escXml(n.detail ? `${n.label} — ${n.detail}` : n.label)}</title>`);
    }
    out.push(`  <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8" fill="#f5f5f5"/>`);
    out.push(
      `  <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8" fill="${t.fill}" stroke="${t.stroke}" stroke-width="${sw}"${dash}/>`,
    );

    if (n.tag) {
      const tw = ceil4(textWidth(n.tag, 7, true, 0.08) + 10);
      out.push(
        `  <rect x="${n.x + 8}" y="${n.y + 6}" width="${tw}" height="12" rx="2" fill="none" stroke="${t.tagStroke}" stroke-width="0.8"/>`,
      );
      out.push(
        `  <text x="${n.x + 8 + round4(tw / 2)}" y="${n.y + 15}" fill="${t.text}" font-size="7" font-family="'Geist Mono', ui-monospace, Menlo, monospace" text-anchor="middle" letter-spacing="0.08em">${escXml(n.tag)}</text>`,
      );
    }

    if (n.badges?.length) {
      let rxCursor = n.x + n.w - 8 - (n.end ? 22 : 0);
      for (let bi = n.badges.length - 1; bi >= 0; bi--) {
        const badge = n.badges[bi];
        const isRuleBadge = /^R\d+$/i.test(badge);
        const bw = Math.max(20, ceil4(textWidth(badge, 7, true, 0.06) + 8));
        const bx = rxCursor - bw;
        const bStroke = isRuleBadge ? "#bf4520" : t.tagStroke;
        const bFill = isRuleBadge ? "rgba(191,69,32,0.12)" : "rgba(45,49,66,0.05)";
        const bText = isRuleBadge ? "#bf4520" : t.text;
        out.push(
          `  <rect x="${bx}" y="${n.y + 6}" width="${bw}" height="12" rx="2" fill="${bFill}" stroke="${bStroke}" stroke-width="0.8"/>`,
        );
        out.push(
          `  <text x="${bx + round4(bw / 2)}" y="${n.y + 15}" fill="${bText}" font-size="7" font-family="'Geist Mono', ui-monospace, Menlo, monospace" font-weight="600" text-anchor="middle" letter-spacing="0.06em">${escXml(badge)}</text>`,
        );
        rxCursor = bx - 4;
      }
    }

    if (n.end) {
      out.push(
        `  <circle cx="${n.x + n.w - 16}" cy="${n.y + 14}" r="7" fill="none" stroke="${t.stroke}" stroke-width="1"/>`,
      );
      out.push(`  <circle cx="${n.x + n.w - 16}" cy="${n.y + 14}" r="4" fill="${t.stroke}"/>`);
    }

    const bodyTop = n.y + (n.tag || n.badges?.length ? 26 : 12);
    const totalTextH = n.titleLines.length * 16 + (n.subLines.length ? n.subLines.length * 13 + 2 : 0);
    const availH = n.y + n.h - bodyTop - 6;
    let ty = bodyTop + Math.max(10, Math.round((availH - totalTextH) / 2) + 11);

    for (const line of n.titleLines) {
      out.push(
        `  <text x="${n.cx}" y="${ty}" fill="#2d3142" font-size="12" font-weight="600" font-family="'Geist', system-ui, sans-serif" text-anchor="middle">${escXml(line)}</text>`,
      );
      ty += 16;
    }
    if (n.subLines.length) {
      ty += 1;
      for (const sline of n.subLines) {
        out.push(
          `  <text x="${n.cx}" y="${ty}" fill="#4f5d75" font-size="9" font-family="'Geist Mono', ui-monospace, Menlo, monospace" text-anchor="middle">${escXml(sline)}</text>`,
        );
        ty += 13;
      }
    }
    out.push(`</g>`);
  }

  // Horizontal bottom legend strip
  if (section.legend.length) {
    const ly = contentBottom + 8;
    out.push(`<line x1="24" y1="${ly}" x2="${svgW - 24}" y2="${ly}" stroke="rgba(45,49,66,0.12)" stroke-width="1"/>`);
    out.push(
      `<text x="24" y="${ly + 32}" fill="#4f5d75" font-size="8" font-family="'Geist Mono', ui-monospace, Menlo, monospace" letter-spacing="0.16em">LEGEND</text>`,
    );
    let lx = 96;
    for (const item of section.legend) {
      const t = TONES[item.tone];
      const dash = item.dotted ? ` stroke-dasharray="3,3"` : item.dashed ? ` stroke-dasharray="5,4"` : "";
      const lw = ceil4(textWidth(item.label, 9, true, 0));
      if (lx + 32 + lw > svgW - 24) break;
      out.push(
        `<rect x="${lx}" y="${ly + 20}" width="22" height="14" rx="4" fill="${t.fill}" stroke="${t.stroke}" stroke-width="1.2"${dash}/>`,
      );
      out.push(
        `<text x="${lx + 28}" y="${ly + 31}" fill="${t.text === "#2d3142" ? "#4f5d75" : t.text}" font-size="9" font-family="'Geist Mono', ui-monospace, Menlo, monospace">${escXml(item.label)}</text>`,
      );
      lx += 32 + lw + 22;
    }
  }

  out.push(`</svg>`);
  return { svg: out.join("\n"), width: svgW, height: svgH };
}

export function renderEditorialHtml(page: EditorialPage): string {
  const slug = page.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "statechart";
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
      --color-paper:       #f5f5f5;
      --color-paper-2:     #ececec;
      --color-ink:         #2d3142;
      --color-muted:       #4f5d75;
      --color-soft:        #5a6580;
      --color-rule:        rgba(45,49,66,0.12);
      --color-accent:      #bf4520;
      --color-accent-tint: rgba(191,69,32,0.08);
      --color-link:        #2e5aa8;
      --font-sans:         'Geist', system-ui, sans-serif;
      --font-serif:        'Instrument Serif', 'Times New Roman', serif;
      --font-mono:         'Geist Mono', ui-monospace, Menlo, monospace;
    }

    body {
      font-family: var(--font-sans);
      background: var(--color-paper);
      color: var(--color-ink);
      line-height: 1.55;
      padding: 2rem 1.5rem 3rem;
    }

    .container {
      max-width: 1000px;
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
      font-size: 0.6875rem;
      font-weight: 500;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--color-muted);
      margin-bottom: 0.5rem;
    }
    h1 {
      font-family: var(--font-serif);
      font-size: clamp(1.75rem, 2.8vw + 0.75rem, 2.4rem);
      font-weight: 400;
      letter-spacing: -0.02em;
      line-height: 1.1;
      color: var(--color-ink);
      margin-bottom: 0.5rem;
    }
    .subtitle {
      font-size: 0.95rem;
      color: var(--color-muted);
      max-width: 68ch;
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
      border-radius: 6px;
      padding: 0.75rem 0.9rem;
    }
    .metric.focal {
      background: var(--color-accent-tint);
      border-color: var(--color-accent);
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
      font-size: 0.75rem;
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
      background: var(--color-paper);
      border: 1px solid var(--color-rule);
      border-radius: 6px;
      padding: 0.75rem;
    }
    .diagram-container {
      width: 100%;
      overflow-x: auto;
    }
    .diagram-container svg {
      width: 100%;
      display: block;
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
      border-radius: 6px;
      padding: 1.1rem;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }
    .card.tone-focal { border-left: 3px solid var(--color-accent); }
    .card.tone-warn { border-left: 3px solid #b85a06; }
    .card.tone-closed { border-left: 3px solid #145a32; }
    .card-header {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      padding-bottom: 0.6rem;
      border-bottom: 1px solid rgba(45,49,66,0.08);
    }
    .card-dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      flex-shrink: 0;
      background: var(--color-muted);
    }
    .card-dot.focal { background: var(--color-accent); }
    .card-dot.warn { background: #b85a06; }
    .card-dot.link { background: var(--color-link); }
    .card-dot.closed { background: #145a32; }
    .card h3 {
      font-family: var(--font-mono);
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--color-ink);
    }
    .card p, .card li {
      font-size: 0.83rem;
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
      color: rgba(45,49,66,0.28);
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
      border-radius: 6px;
      padding: 0.9rem 1.05rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .ledger-entry.tone-focal { border-left: 3px solid var(--color-accent); }
    .ledger-entry.tone-warn { border-left: 3px solid #b85a06; }
    .ledger-entry.tone-link { border-left: 3px solid var(--color-link); }
    .ledger-entry.tone-closed { border-left: 3px solid #145a32; }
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
      border-radius: 3px;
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
      border-radius: 3px;
    }
    .ledger-code {
      font-family: var(--font-mono);
      font-size: 0.76rem;
      line-height: 1.45;
      background: var(--color-paper);
      border: 1px solid var(--color-rule);
      border-radius: 4px;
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
      border-radius: 6px;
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
</body>
</html>
`;
}
