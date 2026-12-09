import assert from "node:assert/strict";
import test from "node:test";
import {
  type EditorialEdge,
  type EditorialNode,
  type EditorialPhaseColor,
  type EditorialSection,
  renderEditorialHtml,
  renderEditorialSvg,
} from "../backends/editorial-svg.ts";

type Rect = { x: number; y: number; w: number; h: number };
type Pt = { x: number; y: number };

function parseSvgGeometry(svg: string) {
  const vbMatch = svg.match(/viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/);
  assert.ok(vbMatch, "SVG must include numeric viewBox");
  const width = Number(vbMatch[1]);
  const height = Number(vbMatch[2]);

  const wAttr = svg.match(/\bwidth="(\d+(?:\.\d+)?)"/);
  const hAttr = svg.match(/\bheight="(\d+(?:\.\d+)?)"/);
  assert.ok(wAttr && hAttr, "Standalone SVG must expose numeric width and height attributes");
  assert.equal(Number(wAttr[1]), width);
  assert.equal(Number(hAttr[1]), height);

  const nodes: { id: string; rect: Rect }[] = [];
  const nodeRegex =
    /<g class="node [^"]*" data-id="([^"]+)"[^>]*>[\s\S]*?<rect class="node-bg" x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/g;
  for (const m of svg.matchAll(nodeRegex)) {
    nodes.push({
      id: m[1],
      rect: {
        x: Number(m[2]),
        y: Number(m[3]),
        w: Number(m[4]),
        h: Number(m[5]),
      },
    });
  }

  const labels: { from: string; to: string; text: string; rect: Rect }[] = [];
  const labelRegex =
    /<g class="edge-label" data-from="([^"]+)" data-to="([^"]+)"[^>]*><rect class="pill-bg" x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"[^>]*\/>([\s\S]*?)<\/g>/g;
  for (const m of svg.matchAll(labelRegex)) {
    const innerTexts = [...m[7].matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((t) => t[1]);
    labels.push({
      from: m[1],
      to: m[2],
      rect: {
        x: Number(m[3]),
        y: Number(m[4]),
        w: Number(m[5]),
        h: Number(m[6]),
      },
      text: innerTexts.join(" "),
    });
  }

  const edges: { from: string; to: string; pts: Pt[] }[] = [];
  const edgeRegex =
    /<g class="edge [^"]*" data-from="([^"]+)" data-to="([^"]+)"[^>]*>([\s\S]*?)<\/g>/g;
  for (const m of svg.matchAll(edgeRegex)) {
    const ds = [...m[3].matchAll(/<path d="([^"]+)"/g)].map((p) => p[1]);
    const mainD = ds.at(-1);
    if (!mainD) continue;
    const pts = parsePathVertices(mainD);
    edges.push({ from: m[1], to: m[2], pts });
  }

  return { width, height, nodes, labels, edges };
}

function parsePathVertices(d: string): Pt[] {
  const tokens = d.trim().split(/\s+/);
  const pts: Pt[] = [];
  let i = 0;
  while (i < tokens.length) {
    const cmd = tokens[i++];
    if (cmd === "M" || cmd === "L") {
      pts.push({ x: Number(tokens[i++]), y: Number(tokens[i++]) });
    } else if (cmd === "Q") {
      const cx = Number(tokens[i++]);
      const cy = Number(tokens[i++]);
      const ex = Number(tokens[i++]);
      const ey = Number(tokens[i++]);
      // Push corner intersection for sharp orthogonal segment inspection
      pts.push({ x: cx, y: cy });
      pts.push({ x: ex, y: ey });
    }
  }
  return pts;
}

function rectsOverlap(a: Rect, b: Rect, pad = 0): boolean {
  return (
    a.x < b.x + b.w + pad &&
    a.x + a.w + pad > b.x &&
    a.y < b.y + b.h + pad &&
    a.y + a.h + pad > b.y
  );
}

function interiorSegmentHitsRect(a: Pt, b: Pt, r: Rect): boolean {
  const minX = Math.min(a.x, b.x);
  const maxX = Math.max(a.x, b.x);
  const minY = Math.min(a.y, b.y);
  const maxY = Math.max(a.y, b.y);
  // Strict interior test (-1px inset) so boundary touches do not false-positive
  return maxX > r.x + 1 && minX < r.x + r.w - 1 && maxY > r.y + 1 && minY < r.y + r.h - 1;
}

function simplifyCollinear(pts: Pt[]): Pt[] {
  const out: Pt[] = [];
  for (const p of pts) {
    const prev = out.at(-1);
    if (prev && Math.abs(prev.x - p.x) < 0.5 && Math.abs(prev.y - p.y) < 0.5) continue;
    if (out.length >= 2) {
      const a = out[out.length - 2];
      const b = out[out.length - 1];
      if (
        (Math.abs(a.x - b.x) < 0.5 && Math.abs(b.x - p.x) < 0.5) ||
        (Math.abs(a.y - b.y) < 0.5 && Math.abs(b.y - p.y) < 0.5)
      ) {
        out[out.length - 1] = p;
        continue;
      }
    }
    out.push(p);
  }
  return out;
}

function assertGeometricInvariants(section: EditorialSection, svg: string, ctxLabel: string) {
  const g = parseSvgGeometry(svg);

  // 1. All nodes & labels stay inside SVG bounds
  for (const n of g.nodes) {
    assert.ok(
      n.rect.x >= 0 && n.rect.y >= 0 && n.rect.x + n.rect.w <= g.width && n.rect.y + n.rect.h <= g.height,
      `${ctxLabel}: node ${n.id} out of bounds`,
    );
  }
  for (const l of g.labels) {
    assert.ok(
      l.rect.x >= 0 && l.rect.y >= 0 && l.rect.x + l.rect.w <= g.width && l.rect.y + l.rect.h <= g.height,
      `${ctxLabel}: label "${l.text}" out of bounds`,
    );
  }

  // 2. Zero node-node overlaps
  for (let i = 0; i < g.nodes.length; i++) {
    for (let j = i + 1; j < g.nodes.length; j++) {
      assert.ok(
        !rectsOverlap(g.nodes[i].rect, g.nodes[j].rect, 2),
        `${ctxLabel}: nodes ${g.nodes[i].id} and ${g.nodes[j].id} overlap`,
      );
    }
  }

  // 3. Zero label-node overlaps
  for (const l of g.labels) {
    for (const n of g.nodes) {
      assert.ok(
        !rectsOverlap(l.rect, n.rect, 0),
        `${ctxLabel}: label "${l.text}" overlaps node ${n.id}`,
      );
    }
  }

  // 4. Zero label-label overlaps
  for (let i = 0; i < g.labels.length; i++) {
    for (let j = i + 1; j < g.labels.length; j++) {
      assert.ok(
        !rectsOverlap(g.labels[i].rect, g.labels[j].rect, 0),
        `${ctxLabel}: labels "${g.labels[i].text}" and "${g.labels[j].text}" overlap`,
      );
    }
  }

  // 5. Zero hairpins (two long antiparallel legs separated by a tiny < 16px perpendicular stub)
  for (const e of g.edges) {
    const verts = simplifyCollinear(e.pts);
    for (let i = 0; i + 3 < verts.length; i++) {
      const p0 = verts[i];
      const p1 = verts[i + 1];
      const p2 = verts[i + 2];
      const p3 = verts[i + 3];
      const d1x = p1.x - p0.x;
      const d1y = p1.y - p0.y;
      const d2x = p2.x - p1.x;
      const d2y = p2.y - p1.y;
      const d3x = p3.x - p2.x;
      const d3y = p3.y - p2.y;
      const l1 = Math.hypot(d1x, d1y);
      const l2 = Math.hypot(d2x, d2y);
      const l3 = Math.hypot(d3x, d3y);
      const oppositeVert =
        Math.abs(d1x) < 1 && Math.abs(d3x) < 1 && Math.sign(d1y) === -Math.sign(d3y) && l1 > 40 && l3 > 40;
      const oppositeHoriz =
        Math.abs(d1y) < 1 && Math.abs(d3y) < 1 && Math.sign(d1x) === -Math.sign(d3x) && l1 > 40 && l3 > 40;
      if ((oppositeVert || oppositeHoriz) && l2 < 16) {
        assert.fail(
          `${ctxLabel}: hairpin U-turn on edge ${e.from}->${e.to}: legs ${l1.toFixed(0)}/${l3.toFixed(0)} gap ${l2.toFixed(0)}`,
        );
      }
    }
  }

  // 6. Zero edge segments cutting through non-endpoint nodes
  const nodeRectById = new Map(g.nodes.map((n) => [n.id, n.rect]));
  for (const e of g.edges) {
    const verts = simplifyCollinear(e.pts);
    for (let i = 0; i < verts.length - 1; i++) {
      for (const [nid, nrect] of nodeRectById) {
        if (nid === e.from || nid === e.to) continue;
        assert.ok(
          !interiorSegmentHitsRect(verts[i], verts[i + 1], nrect),
          `${ctxLabel}: edge ${e.from}->${e.to} cuts through node ${nid}`,
        );
      }
    }
  }

  // 7. Every labeled unique edge renders a label pill
  const mergedKeys = new Set(
    section.edges
      .filter((e) => (e.label ?? "").trim().length > 0 || (e.badges?.length ?? 0) > 0)
      .map(
        (e) =>
          `${e.from}->${e.to}:${e.tone ?? "muted"}:${e.dotted ? 1 : 0}:${e.dashed ? 1 : 0}:${e.thick ? 1 : 0}`,
      ),
  );
  assert.equal(
    g.labels.length,
    mergedKeys.size,
    `${ctxLabel}: expected ${mergedKeys.size} rendered labels, got ${g.labels.length}`,
  );
}

function affiliateCurrentSection(): EditorialSection {
  const sec: EditorialSection = {
    id: "region-0",
    title: "State Machine",
    direction: "LR",
    nodes: [
      { id: "s0", label: "No referral", sublabelLines: ["Referral"], phaseColor: "tan", start: true },
      { id: "s1", label: "Checkout open", sublabelLines: ["Checkout"], phaseColor: "blue" },
      { id: "s2", label: "Fresh referral recorded", sublabelLines: ["Referral"], phaseColor: "tan" },
      { id: "s3", label: "Affiliate locked and reward recorded", sublabelLines: ["Settled"], phaseColor: "teal" },
      { id: "s4", label: "Referral aged out", sublabelLines: ["Referral"], phaseColor: "tan" },
      { id: "s5", label: "Invoice settled without reward", sublabelLines: ["Settled"], phaseColor: "teal" },
    ],
    edges: [
      { from: "s0", to: "s1", label: "Open checkout" },
      { from: "s0", to: "s2", label: "Record link" },
      { from: "s1", to: "s0", label: "Reject code" },
      { from: "s1", to: "s3", label: "Settle invoice" },
      { from: "s1", to: "s5", label: "Settle invoice" },
      { from: "s2", to: "s4", label: "Link expires" },
      { from: "s2", to: "s1", label: "Open checkout" },
      { from: "s4", to: "s2", label: "Record link" },
      { from: "s4", to: "s1", label: "Open checkout" },
      { from: "s1", to: "s2", label: "Reject code" },
      { from: "s1", to: "s4", label: "Reject code" },
    ],
    legend: [
      { label: "Initial state", tone: "default", kind: "start" },
      { label: "Terminal state", tone: "default", kind: "end" },
      { label: "Referral", tone: "default", phaseColor: "tan" },
      { label: "Checkout", tone: "default", phaseColor: "blue" },
      { label: "Settled", tone: "default", phaseColor: "teal" },
    ],
  };
  sec.nodes[4].end = true;
  sec.nodes[5].end = true;
  return sec;
}

function affiliateLegacySection(): EditorialSection {
  const base = affiliateCurrentSection();
  return {
    ...base,
    nodes: base.nodes.map((n, i) => ({
      ...n,
      tone: i === 0 ? "default" : "warn",
      tag: i === 0 ? undefined : "MAY BREAK",
      badges: i === 0 ? ["R1", "R2"] : i === 3 ? ["R2"] : ["R1", "R2"],
    })),
    edges: [
      ...base.edges.map((e, i) => ({
        ...e,
        tone: (i < 7 || i >= 9 ? "link" : "muted") as EditorialEdge["tone"],
        thick: i < 7 || i >= 9,
        badges: i === 1 || i === 6 ? ["R1", "R2"] : i === 3 ? ["R2"] : undefined,
      })),
      { from: "s1", to: "s1", label: "Open checkout or Record link", tone: "link", thick: true },
    ],
    legend: [
      { label: "Initial state", tone: "default", kind: "start" },
      { label: "Referral", tone: "default", phaseColor: "tan" },
      { label: "Shortest bug path", tone: "link", kind: "edge", thick: true },
      { label: "May break rule", tone: "warn" },
    ],
  };
}

test("Affiliate current chart: zero hairpins, all 11 labels, distinct phase colors, compact layout", () => {
  const sec = affiliateCurrentSection();
  const { svg, width, height } = renderEditorialSvg([sec], "affiliate");
  assertGeometricInvariants(sec, svg, "affiliate-current");

  assert.ok(width <= 1320, `Expected compact width <= 1320, got ${width}`);
  assert.ok(height <= 560, `Expected compact height <= 560, got ${height}`);
  assert.ok(svg.includes("var(--sc-phase-tan-fill)"), "Should render tan phase tint variable");
  assert.ok(svg.includes("var(--sc-phase-blue-fill)"), "Should render blue phase tint variable");
  assert.ok(svg.includes("var(--sc-phase-teal-fill)"), "Should render teal phase tint variable");
  assert.ok(svg.includes('class="phase-pill"'), "Should render phase pill inside healthy nodes");
  assert.ok(svg.includes("@media (prefers-color-scheme: dark)"), "Should include dark mode CSS block");
  assert.ok(svg.includes("Initial state"), "Legend should include Initial state");
  assert.ok(svg.includes("Settled"), "Legend should include Settled phase");

  const geom = parseSvgGeometry(svg);
  let straightCount = 0;
  let busCount = 0;
  let pillOtherEdgeHits = 0;
  for (const e of geom.edges) {
    const verts = simplifyCollinear(e.pts);
    if (verts.length === 2) straightCount++;
    if (verts.length === 4) {
      const midLen = Math.hypot(verts[2].x - verts[1].x, verts[2].y - verts[1].y);
      assert.ok(midLen > 16 || e.from === e.to, `Unexpected micro-jog (${midLen}px) on ${e.from}->${e.to}`);
    }
    const isBusPair =
      (e.from === "s0" && e.to === "s1") ||
      (e.from === "s1" && e.to === "s0") ||
      (e.from === "s2" && e.to === "s4") ||
      (e.from === "s4" && e.to === "s2");
    if (isBusPair) {
      busCount++;
      assert.equal(verts.length, 4, `Expected 2-bend U-arch (4 vertices) for ${e.from}->${e.to}, got ${verts.length}`);
    }
  }
  assert.ok(straightCount >= 4, `Expected >= 4 straight 0-bend edges, got ${straightCount}`);
  assert.equal(busCount, 4, "Should check all 4 bus arches");
  for (const l of geom.labels) {
    for (const n of geom.nodes) {
      const dx = Math.max(n.rect.x - (l.rect.x + l.rect.w), l.rect.x - (n.rect.x + n.rect.w), 0);
      const dy = Math.max(n.rect.y - (l.rect.y + l.rect.h), l.rect.y - (n.rect.y + n.rect.h), 0);
      assert.ok(Math.hypot(dx, dy) >= 8, `Pill "${l.text}" too close to node ${n.id}`);
    }
    for (const e of geom.edges) {
      if (e.from === l.from && e.to === l.to) continue;
      for (let i = 0; i + 1 < e.pts.length; i++) {
        if (interiorSegmentHitsRect(e.pts[i], e.pts[i + 1], l.rect)) pillOtherEdgeHits++;
      }
    }
  }
  assert.equal(pillOtherEdgeHits, 0, "Zero pills may intersect unrelated edges in Affiliate current");
  assert.ok(svg.includes("Terminal state"), "Legend should include Terminal state");
});

test("Affiliate legacy chart: zero hairpins, all 12 labels, zero pill-edge collisions, and interactive HTML toolbar", () => {
  const sec = affiliateLegacySection();
  const { svg } = renderEditorialSvg([sec], "affiliate-legacy");
  assertGeometricInvariants(sec, svg, "affiliate-legacy");
  assert.ok(svg.includes('class="edge-badge-bg"'), "Should render inline badge chips inside edge pills");
  assert.ok(svg.includes("May break rule"), "Legend should include May break rule");
  assert.ok(svg.includes("Shortest bug path"), "Legend should include Shortest bug path");

  const geom = parseSvgGeometry(svg);
  let straightCount = 0;
  let pillOtherEdgeHits = 0;
  for (const e of geom.edges) {
    const verts = simplifyCollinear(e.pts);
    if (verts.length === 2) straightCount++;
    const isBusPair =
      (e.from === "s0" && e.to === "s1") ||
      (e.from === "s1" && e.to === "s0") ||
      (e.from === "s2" && e.to === "s4") ||
      (e.from === "s4" && e.to === "s2");
    if (isBusPair) {
      assert.equal(verts.length, 4, `Expected 2-bend U-arch (4 vertices) for ${e.from}->${e.to}, got ${verts.length}`);
    }
  }
  assert.ok(straightCount >= 4, `Expected >= 4 straight 0-bend edges in legacy, got ${straightCount}`);
  for (const l of geom.labels) {
    for (const e of geom.edges) {
      if (e.from === l.from && e.to === l.to) continue;
      for (let i = 0; i + 1 < e.pts.length; i++) {
        if (interiorSegmentHitsRect(e.pts[i], e.pts[i + 1], l.rect)) pillOtherEdgeHits++;
      }
    }
  }
  assert.equal(pillOtherEdgeHits, 0, "Zero pills may intersect unrelated edges in Affiliate legacy");

  const html = renderEditorialHtml({
    title: "Affiliate Legacy",
    eyebrow: "TLA+ Model Check",
    subtitle: "Legacy test",
    metrics: [{ label: "Broken", value: "2", focal: true }],
    sections: [sec],
    cards: [{ title: "R1 · MatchingCheckoutReused", tone: "focal", summary: "Breaks", ruleName: "MatchingCheckoutReused" }],
    footerLeft: "Test",
    footerRight: "Offline",
  });
  assert.ok(html.includes("data-theme-toggle"), "HTML must include theme toggle toolbar button");
  assert.ok(html.includes("Download SVG"), "HTML must include Download SVG button");
  assert.ok(html.includes('data-rule="MatchingCheckoutReused"'), "HTML cards must emit data-rule for click-to-pin");
});

test("Parallel same-direction edges merge cleanly without duplicate overlapping labels", () => {
  const sec: EditorialSection = {
    id: "parallel",
    direction: "LR",
    nodes: [
      { id: "a", label: "Idle", start: true },
      { id: "b", label: "Active" },
    ],
    edges: [
      { from: "a", to: "b", label: "Press start" },
      { from: "a", to: "b", label: "Auto resume" },
      { from: "b", to: "a", label: "Timeout" },
    ],
    legend: [{ label: "Reachable state", tone: "default" }],
  };
  const { svg } = renderEditorialSvg([sec], "parallel");
  assertGeometricInvariants(sec, svg, "parallel");
  assert.ok(svg.includes("Press start / Auto resume"), "Merged parallel edge should combine labels");
});

test("Same-rank adjacent and non-adjacent edges route cleanly in LR and TD without hairpins", () => {
  for (const direction of ["LR", "TD"] as const) {
    const sec: EditorialSection = {
      id: `same-rank-${direction}`,
      direction,
      nodes: [
        { id: "r0", label: "Start", start: true },
        { id: "a", label: "Branch A" },
        { id: "b", label: "Branch B" },
        { id: "c", label: "Branch C" },
      ],
      edges: [
        { from: "r0", to: "a", label: "Take A" },
        { from: "r0", to: "b", label: "Take B" },
        { from: "r0", to: "c", label: "Take C" },
        { from: "a", to: "b", label: "A to B" },
        { from: "b", to: "a", label: "B to A" },
        { from: "a", to: "c", label: "Skip B" },
      ],
      legend: [{ label: "Reachable state", tone: "default" }],
    };
    const { svg } = renderEditorialSvg([sec], `same-rank-${direction}`);
    assertGeometricInvariants(sec, svg, `same-rank-${direction}`);
  }
});

test("Nested zones and Lean 4 TD/LR graphs with formal marks and dotted edges render cleanly", () => {
  const sec: EditorialSection = {
    id: "lean",
    direction: "TD",
    nodes: [
      { id: "n0", label: "Main theorem", tag: "TARGET", badges: ["#1"], tone: "link" },
      { id: "n1", label: "Helper lemma", tag: "PROVEN", badges: ["#2"], tone: "closed", zone: "Core" },
      { id: "n2", label: "Missing step", tag: "SORRY", badges: ["#3"], tone: "focal", zone: "Core" },
      { id: "n3", label: "External axiom", tag: "AXIOM", badges: ["#4"], tone: "warn" },
    ],
    edges: [
      { from: "n0", to: "n1", label: "uses" },
      { from: "n0", to: "n2", label: "unproven path", tone: "focal", thick: true },
      { from: "n1", to: "n3", label: "via def", dotted: true },
    ],
    legend: [
      { label: "Target / goal", tone: "link" },
      { label: "Proven / clean", tone: "closed" },
      { label: "Axiom / open / gap", tone: "warn" },
      { label: "Sorry / error / native", tone: "focal" },
      { label: "Via user def", tone: "muted", kind: "edge", dotted: true },
    ],
  };
  const { svg } = renderEditorialSvg([sec], "lean");
  assertGeometricInvariants(sec, svg, "lean-td");

  const html = renderEditorialHtml({
    title: "Lean Proof",
    eyebrow: "Lean 4",
    subtitle: "Test",
    metrics: [{ label: "Nodes", value: "4" }],
    sections: [sec],
    footerLeft: "Test",
    footerRight: "Offline",
  });
  assert.ok(html.includes("<svg "), "HTML must embed rendered SVG");
});

test("Multi-overlap and disjoint local-span bus edges share tracks cleanly without overlapping highways", () => {
  for (const direction of ["LR", "TD"] as const) {
    const sec: EditorialSection = {
      id: `multi-bus-${direction}`,
      direction,
      nodes: [
        { id: "n0", label: "Rank 0", start: true },
        { id: "n1", label: "Rank 1" },
        { id: "n2", label: "Rank 2" },
        { id: "n3", label: "Rank 3" },
        { id: "n4", label: "Rank 4" },
      ],
      edges: [
        { from: "n0", to: "n1", label: "0->1" },
        { from: "n1", to: "n2", label: "1->2" },
        { from: "n2", to: "n3", label: "2->3" },
        { from: "n3", to: "n4", label: "3->4" },
        { from: "n0", to: "n2", label: "Skip 0-2" },
        { from: "n2", to: "n4", label: "Skip 2-4" },
        { from: "n0", to: "n3", label: "Skip 0-3" },
        { from: "n1", to: "n4", label: "Skip 1-4" },
        { from: "n0", to: "n4", label: "Skip 0-4" },
      ],
      legend: [{ label: "Reachable state", tone: "default" }],
    };
    const { svg } = renderEditorialSvg([sec], `multi-bus-${direction}`);
    assertGeometricInvariants(sec, svg, `multi-bus-${direction}`);

    // Verify overlapping bus highway middle segments do not share exact collinear coordinates
    const geom = parseSvgGeometry(svg);
    const highwaySegOf = (pts: Pt[]): [Pt, Pt] | undefined => {
      const verts = simplifyCollinear(pts);
      if (verts.length < 4 || verts.length > 6) return undefined;
      let best: { p1: Pt; p2: Pt; len: number } | undefined;
      for (let k = 0; k + 1 < verts.length; k++) {
        const p1 = verts[k];
        const p2 = verts[k + 1];
        const matchAxis = direction === "LR" ? Math.abs(p1.y - p2.y) < 1 : Math.abs(p1.x - p2.x) < 1;
        if (!matchAxis) continue;
        const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        if (!best || len > best.len) best = { p1, p2, len };
      }
      return best ? [best.p1, best.p2] : undefined;
    };
    const busEdges = geom.edges.filter((e) => e.from !== e.to && simplifyCollinear(e.pts).length >= 4);
    for (let i = 0; i < busEdges.length; i++) {
      const ha = highwaySegOf(busEdges[i].pts);
      if (!ha) continue;
      for (let j = i + 1; j < busEdges.length; j++) {
        const hb = highwaySegOf(busEdges[j].pts);
        if (!hb) continue;
        const [a1, a2] = ha;
        const [b1, b2] = hb;
        if (direction === "LR") {
          if (Math.abs(a1.y - b1.y) < 1 && Math.abs(a2.y - b2.y) < 1) {
            const aMin = Math.min(a1.x, a2.x);
            const aMax = Math.max(a1.x, a2.x);
            const bMin = Math.min(b1.x, b2.x);
            const bMax = Math.max(b1.x, b2.x);
            assert.ok(
              aMax <= bMin || bMax <= aMin,
              `multi-bus-LR: overlapping bus highways at y=${a1.y}`,
            );
          }
        } else {
          if (Math.abs(a1.x - b1.x) < 1 && Math.abs(a2.x - b2.x) < 1) {
            const aMin = Math.min(a1.y, a2.y);
            const aMax = Math.max(a1.y, a2.y);
            const bMin = Math.min(b1.y, b2.y);
            const bMax = Math.max(b1.y, b2.y);
            assert.ok(
              aMax <= bMin || bMax <= aMin,
              `multi-bus-TD: overlapping bus highways at x=${a1.x}`,
            );
          }
        }
      }
    }
  }
});

test("Property fuzz: 40 seeded cyclic/acyclic graphs satisfy all geometric invariants", () => {
  let seed = 0x51a7e99;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const pick = <T>(arr: readonly T[]): T => arr[Math.floor(next() * arr.length)];
  const phases: EditorialPhaseColor[] = ["tan", "blue", "teal", "purple", "yellow", "orange", "pink"];

  for (let trial = 0; trial < 40; trial++) {
    const nCount = 3 + Math.floor(next() * 10);
    const direction = trial % 3 === 0 ? "TD" : "LR";
    const useZones = trial % 5 === 0;
    const nodes: EditorialNode[] = [];
    for (let i = 0; i < nCount; i++) {
      nodes.push({
        id: `s${i}`,
        label: `State ${i} phase`,
        phaseColor: pick(phases),
        start: i === 0,
        zone: useZones && i > 0 ? `Zone ${i % 2}` : undefined,
      });
    }

    const edges: EditorialEdge[] = [];
    const seen = new Set<string>();
    // Ensure connected backbone
    for (let i = 1; i < nCount; i++) {
      const from = `s${Math.floor(next() * i)}`;
      const to = `s${i}`;
      seen.add(`${from}->${to}`);
      edges.push({ from, to, label: `Step ${from} to ${to}` });
    }
    // Add random back-edges, skip-edges, reciprocal pairs, and self-loops
    const extra = 2 + Math.floor(next() * nCount);
    for (let k = 0; k < extra; k++) {
      const u = Math.floor(next() * nCount);
      const v = Math.floor(next() * nCount);
      const key = `s${u}->s${v}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from: `s${u}`, to: `s${v}`, label: u === v ? `Loop ${u}` : `Action ${u}-${v}` });
    }

    const sec: EditorialSection = {
      id: `fuzz-${trial}`,
      direction,
      nodes,
      edges,
      legend: [{ label: "Initial state", tone: "default", kind: "start" }],
    };
    const { svg } = renderEditorialSvg([sec], `fuzz-${trial}`);
    assertGeometricInvariants(sec, svg, `fuzz-${trial}-${direction}`);
  }
});
