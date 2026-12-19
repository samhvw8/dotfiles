import type {
  BudgetedBlocks,
  BudgetedLemmas,
  Drawn,
  Facts,
  Flow,
  Goal,
  GoalId,
  Hyp,
  LemmaGraph,
  Step,
  StepId,
  Trust,
  Verdict,
} from "../ir.ts";
import { byText, isSyntheticNativeAx } from "../ir.ts";
import {
  type EditorialCard,
  type EditorialEdge,
  type EditorialLedgerEntry,
  type EditorialLegendItem,
  type EditorialMetric,
  type EditorialNode,
  type EditorialPage,
  type EditorialSection,
  type EditorialTone,
  renderEditorialHtml,
  renderEditorialSvg,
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

function chooseFlowDirection(flow: Flow): "TD" | "LR" {
  const rank = new Map<string, number>();
  const adj = new Map<string, string[]>();
  const indeg = new Map<string, number>();
  for (const n of flow.nodes) {
    adj.set(n.id, []);
    indeg.set(n.id, 0);
  }
  for (const e of flow.edges) {
    if (e.from === e.to) continue;
    adj.get(e.from)?.push(e.to);
    indeg.set(e.to, (indeg.get(e.to) ?? 0) + 1);
  }
  const queue: string[] = [];
  for (const n of flow.nodes) {
    if ((indeg.get(n.id) ?? 0) === 0) {
      rank.set(n.id, 0);
      queue.push(n.id);
    }
  }
  for (let i = 0; i < queue.length; i++) {
    const u = queue[i];
    const ru = rank.get(u) ?? 0;
    for (const v of adj.get(u) ?? []) {
      if ((rank.get(v) ?? -1) < ru + 1) {
        rank.set(v, ru + 1);
        queue.push(v);
      }
    }
  }
  const perRank = new Map<number, number>();
  for (const n of flow.nodes) {
    const r = rank.get(n.id) ?? 0;
    perRank.set(r, (perRank.get(r) ?? 0) + 1);
  }
  const maxWidth = Math.max(0, ...perRank.values());
  return maxWidth > 3 ? "LR" : "TD";
}

function stripDividerLines(lines: readonly string[]): string[] {
  return lines.map((l) => l.trim()).filter((l) => l.length > 0 && !/^[─\-=]{3,}$/.test(l));
}

const isTypeBinder = (h: Hyp): boolean =>
  h.type === "Type" ||
  h.type.startsWith("Type ") ||
  h.type === "Sort" ||
  h.type.startsWith("Sort ");

const hypSig = (h: Hyp): string => (h.value !== undefined ? `${h.type} := ${h.value}` : h.type);

function addedHyps(entryGoal: Goal, parentGoal: Goal | undefined, hyps: readonly Hyp[]): Hyp[] {
  if (!parentGoal) return [];
  const prev = new Map<string, string>();
  for (const hid of parentGoal.hyps) {
    const h = hyps[hid];
    if (h) prev.set(h.name, hypSig(h));
  }
  const out: Hyp[] = [];
  for (const hid of entryGoal.hyps) {
    const h = hyps[hid];
    if (!h || isTypeBinder(h)) continue;
    const sig = prev.get(h.name);
    if (sig === undefined || sig !== hypSig(h)) out.push(h);
  }
  return out;
}

function buildLemmaLedger(input: {
  facts: Facts;
  graph: LemmaGraph;
  budgeted: BudgetedLemmas;
  trust: Trust;
}): { ledger: EditorialLedgerEntry[]; badgeById: Map<string, string> } {
  const { facts, graph, budgeted, trust } = input;
  const ordered = [graph.target, ...[...budgeted.kept].filter((n) => n !== graph.target).sort(byText)];
  const badgeById = new Map<string, string>();
  const ledger: EditorialLedgerEntry[] = [];

  let nextId = 0;
  let seq = 1;
  for (const name of ordered) {
    const lemma = graph.lemmas.get(name);
    if (!lemma) continue;
    const flowId = `n${nextId++}`;
    const idx = `#${seq++}`;
    badgeById.set(flowId, idx);

    const ownDoubts = trust.own.get(name) ?? [];
    const belowDoubts = trust.below.get(name) ?? [];
    let tone: EditorialTone = "closed";
    let kind = lemma.decl.kind.toUpperCase();
    if (name === graph.target) {
      tone = ownDoubts.length || belowDoubts.length ? "warn" : "link";
      kind = "TARGET";
    } else if (ownDoubts.some((d) => d.kind === "error")) {
      tone = "focal";
      kind = "ERROR";
    } else if (ownDoubts.some((d) => d.kind === "sorry")) {
      tone = "focal";
      kind = "SORRY";
    } else if (ownDoubts.some((d) => d.kind === "native" || d.kind === "axiom")) {
      tone = "warn";
      kind = lemma.decl.kind === "axiom" ? "AXIOM" : "DOUBT";
    } else if (lemma.decl.kind === "theorem") {
      tone = "closed";
      kind = "PROVEN";
    }

    const uses = lemma.to.map((e) => {
      const targetName = graph.lemmas.get(e.name)?.decl.userName ?? e.name;
      return e.through === "definition" ? `${targetName} (via def)` : targetName;
    });
    const noteParts: string[] = [];
    if (lemma.decl.doc) noteParts.push(lemma.decl.doc);
    if (lemma.decl.line !== undefined) noteParts.push(`${facts.file}:${lemma.decl.line}`);

    ledger.push({
      index: idx,
      title: lemma.decl.userName,
      tone,
      kind,
      statement: lemma.decl.statement || undefined,
      uses: uses.length ? uses : undefined,
      note: noteParts.length ? noteParts.join(" — ") : undefined,
    });
  }

  return { ledger, badgeById };
}

function buildProofLedger(input: {
  facts: Facts;
  graph: LemmaGraph;
  budgeted: BudgetedBlocks;
  flowNodes: Flow["nodes"];
}): { ledger: EditorialLedgerEntry[]; badgeById: Map<string, string> } {
  const { facts, graph, budgeted, flowNodes } = input;
  const script = facts.script;
  const badgeById = new Map<string, string>();
  const ledger: EditorialLedgerEntry[] = [];
  if (!script) return { ledger, badgeById };

  const goalById = new Map<GoalId, Goal>();
  for (const g of script.goals) goalById.set(g.id, g);
  const stepById = new Map<StepId, Step>();
  for (const s of script.steps) stepById.set(s.id, s);
  const flowNodeById = new Map(flowNodes.map((n) => [n.id, n]));

  const targetUser = graph.lemmas.get(graph.target)?.decl.userName ?? graph.target;
  const dot = targetUser.indexOf(".");
  const prefix = dot === -1 ? "" : targetUser.slice(0, dot + 1);

  let nextId = 0;
  let seq = 1;

  const walk = (block: Drawn, parentLastGoal: Goal | undefined, isRoot: boolean) => {
    const id = `b${nextId++}`;
    const flowNode = flowNodeById.get(id);
    const entryGoal = goalById.get(block.entry);
    const lastGoal = goalById.get(block.last);

    if (!block.hidden) {
      const idx = `#${seq++}`;
      badgeById.set(id, idx);

      const cleanTitle = stripDividerLines(flowNode?.lines ?? [])[0] ?? (isRoot ? facts.target : "Subcase");
      const entryAdded = entryGoal && !block.differentGoals ? addedHyps(entryGoal, parentLastGoal, script.hyps) : [];
      const midAdded =
        entryGoal && lastGoal && lastGoal.id !== entryGoal.id && !block.differentGoals
          ? addedHyps(lastGoal, entryGoal, script.hyps)
          : [];
      const allHyps = [...entryAdded, ...midAdded].map((h) =>
        h.value !== undefined ? `${h.name} : ${h.type} := ${h.value}` : `${h.name} : ${h.type}`,
      );

      const used = new Set<string>();
      const tactics: string[] = [];
      for (const sid of block.steps) {
        const st = stepById.get(sid);
        if (!st) continue;
        const inl = block.inlined.get(sid)?.filter((t) => !st.text.includes(t));
        tactics.push(inl?.length ? `${st.text}  -- inlined: ${inl.join("; ")}` : st.text);
        for (const name of st.names) {
          if (name === graph.target || isSyntheticNativeAx(name)) continue;
          const l = graph.lemmas.get(name);
          if (!l) continue;
          const u = l.decl.userName;
          used.add(prefix && u.startsWith(prefix) ? u.slice(prefix.length) : u);
        }
      }

      let tone: EditorialTone = "closed";
      let kind = "PROVEN";
      if (block.marks.has("error")) {
        tone = "focal";
        kind = "ERROR";
      } else if (block.marks.has("sorry")) {
        tone = "focal";
        kind = "SORRY";
      } else if (block.marks.has("open")) {
        tone = "warn";
        kind = "OPEN";
      } else if (block.marks.has("restsOn")) {
        tone = "warn";
        kind = "GAP";
      } else if (isRoot) {
        tone = "link";
        kind = "GOAL";
      } else if (block.times > 1) {
        tone = "muted";
        kind = `FOLDED ×${block.times}`;
      }

      const statement = block.differentGoals
        ? `(${block.times} folded branches with matching steps and distinct goals)`
        : entryGoal?.target
          ? `⊢ ${entryGoal.target}`
          : undefined;

      ledger.push({
        index: idx,
        title: cleanTitle,
        tone,
        kind,
        statement,
        given: allHyps.length ? allHyps : undefined,
        uses: used.size ? [...used].sort(byText) : undefined,
        tactics: tactics.length ? tactics : undefined,
        note: block.errorLabel ? `Error: ${block.errorLabel}` : undefined,
      });
    }

    for (const child of block.into) {
      walk(child, lastGoal ?? entryGoal, false);
    }
  };

  for (const r of budgeted.roots) {
    walk(r.block, undefined, true);
  }

  return { ledger, badgeById };
}

type LeanMeta = {
  kind: "lemmas" | "proof";
  module: string;
  target: string;
  verdict: Verdict;
  axioms: string[];
  hiddenByView: number;
  facts?: Facts;
  graph?: LemmaGraph;
  budgetedLemmas?: BudgetedLemmas;
  budgetedProof?: BudgetedBlocks;
  trust?: Trust;
};

export function buildLeanPage(flow: Flow, meta: LeanMeta): EditorialPage {
  const zoneByNode = new Map<string, string>();
  for (const g of flow.groups) {
    for (const id of g.nodes) zoneByNode.set(id, g.title);
  }

  let ledger: EditorialLedgerEntry[] = [];
  let badgeById = new Map<string, string>();
  if (meta.kind === "lemmas" && meta.facts && meta.graph && meta.budgetedLemmas && meta.trust) {
    const built = buildLemmaLedger({
      facts: meta.facts,
      graph: meta.graph,
      budgeted: meta.budgetedLemmas,
      trust: meta.trust,
    });
    ledger = built.ledger;
    badgeById = built.badgeById;
  } else if (meta.kind === "proof" && meta.facts && meta.graph && meta.budgetedProof) {
    const built = buildProofLedger({
      facts: meta.facts,
      graph: meta.graph,
      budgeted: meta.budgetedProof,
      flowNodes: flow.nodes,
    });
    ledger = built.ledger;
    badgeById = built.badgeById;
  }

  const usedTones = new Set<EditorialTone>();
  const nodes: EditorialNode[] = flow.nodes.map((n) => {
    const style = toneOfClasses(n.classes);
    usedTones.add(style.tone);
    const cleaned = stripDividerLines(n.lines);
    const label = cleaned[0] ?? n.id;
    const sublabelLines = cleaned.length > 1 ? cleaned.slice(1) : undefined;
    const badge = badgeById.get(n.id);
    return {
      id: n.id,
      label,
      sublabelLines,
      tag: style.tag,
      badges: badge ? [badge] : undefined,
      tone: style.tone,
      dashed: style.dashed,
      dotted: style.dotted,
      zone: zoneByNode.get(n.id),
      detail: cleaned.join(" | "),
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

  const legend: EditorialLegendItem[] = [];
  if (usedTones.has("link")) legend.push({ label: "Target / goal", tone: "link" });
  if (usedTones.has("closed")) legend.push({ label: "Proven / clean", tone: "closed" });
  if (usedTones.has("warn")) legend.push({ label: "Axiom / open / gap", tone: "warn" });
  if (usedTones.has("focal")) legend.push({ label: "Sorry / error / native", tone: "focal" });
  if (edges.some((e) => e.dotted)) {
    legend.push({ label: "Via user def", tone: "muted", kind: "edge", dotted: true });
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

  const direction = chooseFlowDirection(flow);
  const section: EditorialSection = {
    id: meta.kind,
    title: flow.title || (meta.kind === "lemmas" ? "Lemma Dependency Graph" : "Proof Tree"),
    subtitle: `${flow.nodes.length} nodes · ${flow.edges.length} edges · ${direction} · Lean 4 Flow IR`,
    direction,
    nodes,
    edges,
    legend,
  };

  return {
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
    ledgerHeading: meta.kind === "lemmas" ? "Theorem & Dependency Statements" : "Proof Steps Ledger",
    ledgerMeta: ledger.length
      ? `${ledger.length} ${meta.kind === "lemmas" ? "formal statement(s)" : "goal & tactic block(s)"}`
      : undefined,
    ledger: ledger.length ? ledger : undefined,
    transitionsHeading: "Full Node & Edge Index",
    footerLeft: `${meta.module}.lean · Direct Lean IR → ${meta.kind}.html`,
    footerRight: "Offline editorial skin · 0 network requests",
  };
}

export function renderLeanHtml(flow: Flow, meta: LeanMeta): string {
  return renderEditorialHtml(buildLeanPage(flow, meta));
}

export function renderLeanSvg(flow: Flow, meta: LeanMeta): string {
  const page = buildLeanPage(flow, meta);
  const slug =
    page.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "lean";
  return renderEditorialSvg(page.sections, slug).svg;
}
