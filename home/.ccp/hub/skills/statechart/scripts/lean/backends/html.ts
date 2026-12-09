import type { Flow, Verdict } from "../ir.ts";
import {
  type EditorialCard,
  type EditorialEdge,
  type EditorialMetric,
  type EditorialNode,
  type EditorialSection,
  type EditorialTone,
  renderEditorialHtml,
} from "../../backends/editorial-svg.ts";

function toneOfClasses(classes: string[]): {
  tone: EditorialTone;
  tag?: string;
  dashed?: boolean;
  dotted?: boolean;
} {
  if (classes.includes("sorry")) return { tone: "focal", tag: "SORRY" };
  if (classes.includes("error")) return { tone: "focal", tag: "ERROR" };
  if (classes.includes("native")) return { tone: "focal", tag: "NATIVE" };
  if (classes.includes("open")) return { tone: "warn", tag: "OPEN" };
  if (classes.includes("axiom")) return { tone: "warn", tag: "AXIOM" };
  if (classes.includes("restsOn")) return { tone: "warn", tag: "GAP" };
  if (classes.includes("target")) return { tone: "link", tag: "TARGET" };
  if (classes.includes("goalRoot") || classes.includes("subRoot") || classes.includes("termRoot")) {
    return { tone: "link", tag: "GOAL" };
  }
  if (classes.includes("closed")) return { tone: "closed", tag: "PROVEN" };
  if (classes.includes("stub")) return { tone: "muted", tag: "STUB", dashed: true };
  if (classes.includes("folded")) return { tone: "muted", tag: "FOLDED" };
  if (classes.includes("note")) return { tone: "muted", tag: "NOTE", dotted: true };
  return { tone: "default" };
}

export function renderLeanHtml(
  flow: Flow,
  meta: {
    kind: "lemmas" | "proof";
    module: string;
    target: string;
    verdict: Verdict;
    axioms: string[];
    hiddenByView: number;
  },
): string {
  const zoneByNode = new Map<string, string>();
  for (const g of flow.groups) {
    for (const id of g.nodes) zoneByNode.set(id, g.title);
  }

  const usedTones = new Set<EditorialTone>();
  const nodes: EditorialNode[] = flow.nodes.map((n) => {
    const style = toneOfClasses(n.classes);
    usedTones.add(style.tone);
    const label = n.lines[0] ?? n.id;
    const sublabel = n.lines.length > 1 ? n.lines.slice(1).join(" · ") : undefined;
    return {
      id: n.id,
      label,
      sublabel,
      tag: style.tag,
      tone: style.tone,
      dashed: style.dashed,
      dotted: style.dotted,
      zone: zoneByNode.get(n.id),
      detail: n.lines.join(" | "),
    };
  });

  const edges: EditorialEdge[] = flow.edges.map((e) => ({
    from: e.from,
    to: e.to,
    label: e.label,
    dotted: e.dotted,
    thick: e.thick,
    tone: e.thick ? "focal" : e.dotted ? "muted" : "muted",
  }));

  const legend: EditorialSection["legend"] = [];
  if (usedTones.has("link")) legend.push({ label: "Target / goal", tone: "link" });
  if (usedTones.has("closed")) legend.push({ label: "Proven / clean", tone: "closed" });
  if (usedTones.has("warn")) legend.push({ label: "Axiom / open / gap", tone: "warn" });
  if (usedTones.has("focal")) legend.push({ label: "Sorry / error / native", tone: "focal" });
  if (edges.some((e) => e.dotted)) {
    legend.push({ label: "Via user def", tone: "muted", dotted: true });
  }

  const metrics: EditorialMetric[] = [
    {
      label: "Audit Verdict",
      value: meta.verdict.clean ? "Clean" : "Findings",
      note: meta.verdict.clean ? "closed proof" : meta.verdict.reasons.join(", "),
      focal: !meta.verdict.clean,
    },
    {
      label: "Nodes",
      value: String(flow.nodes.length),
      note: meta.kind === "lemmas" ? "theorem dependencies" : "proof blocks",
    },
    {
      label: "Edges",
      value: String(flow.edges.length),
      note: meta.kind === "lemmas" ? "arrows mean uses" : "tactic splits",
    },
    {
      label: "Axioms",
      value: String(meta.axioms.length),
      note: meta.axioms.length ? meta.axioms.join(", ") : "none",
    },
  ];

  const cards: EditorialCard[] = [
    {
      title: meta.target,
      tone: meta.verdict.clean ? "closed" : "focal",
      summary: meta.verdict.clean
        ? `Closed Lean 4 proof resting only on standard axioms (${meta.axioms.join(", ") || "none"}).`
        : `Audit detected findings: ${meta.verdict.reasons.join(", ")}.`,
      note: meta.hiddenByView
        ? `${meta.hiddenByView} supporting lemma(s) hidden by --view (axioms preserved)`
        : undefined,
    },
  ];

  const section: EditorialSection = {
    id: meta.kind,
    title: flow.title || (meta.kind === "lemmas" ? "Lemma Dependency Graph" : "Proof Tree"),
    subtitle: `${flow.nodes.length} nodes · ${flow.edges.length} edges · Lean 4 Flow IR`,
    direction: "TD",
    nodes,
    edges,
    legend,
  };

  return renderEditorialHtml({
    title: flow.title || `${meta.target} (${meta.kind === "lemmas" ? "Lemmas" : "Proof Tree"})`,
    eyebrow: `Lean 4 Verification · ${meta.module}`,
    subtitle:
      meta.kind === "lemmas"
        ? `Theorem dependency graph for ${meta.target}, compiled directly from Lean 4 elaboration facts.`
        : `Tactic proof-tree structure for ${meta.target}, compiled directly from Lean 4 goal states.`,
    metrics,
    sections: [section],
    cardsHeading: "Audit Summary",
    cards,
    transitionsHeading: "Full Node & Edge Index",
    footerLeft: `${meta.module}.lean · Direct Lean IR → ${meta.kind}.html`,
    footerRight: "Offline editorial skin · 0 network requests",
  });
}
