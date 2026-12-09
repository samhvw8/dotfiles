import {
  type Bug,
  type Chart,
  type CheckResult,
  must,
  type Region,
  type Story,
  tupleKey,
} from "../ir.ts";
import {
  type EditorialCard,
  type EditorialEdge,
  type EditorialMetric,
  type EditorialNode,
  type EditorialSection,
  type EditorialTone,
  renderEditorialHtml,
} from "./editorial-svg.ts";
import { drawnEdges } from "./mermaid.ts";

function storySteps(story: Story): string[] {
  const out: string[] = [];
  for (const { step, state } of story) {
    const parts: string[] = [];
    for (const [regionName, names] of Object.entries(state)) {
      parts.push((regionName ? `${regionName}: ` : "") + names.join(" / "));
    }
    const label = parts.join(", ");
    out.push(step ? `${step} → ${label}` : label);
  }
  return out;
}

function buildRegionSection(region: Region, chart: Chart, idx: number): EditorialSection {
  const leafByKey = new Map<string, (typeof region.states)[number]>();
  for (const s of region.states) {
    leafByKey.set(tupleKey(s.path), s);
  }

  const drawn = drawnEdges(region);
  const startTargets = new Set<string>();
  const startFromParent = new Map<string, Set<string>>();
  for (const e of drawn) {
    if (!e.start) continue;
    if (!e.from.length) {
      startTargets.add(tupleKey(e.to));
    } else {
      const pk = tupleKey(e.from);
      let set = startFromParent.get(pk);
      if (!set) startFromParent.set(pk, (set = new Set()));
      set.add(tupleKey(e.to));
    }
  }

  // Group nodes by parent path[0] (when nested) or by view group
  const nodes: EditorialNode[] = [];
  const usedTones = new Set<EditorialTone>();
  let hasDashedRepeat = false;

  for (const s of region.states) {
    const key = tupleKey(s.path);
    const parentZone = s.path.length > 1 ? s.path.slice(0, -1).join(" · ") : undefined;
    const label = s.path[s.path.length - 1];

    const alwaysBreaks = s.breaks.filter((b) => b.always);
    const maybeBreaks = s.breaks.filter((b) => !b.always && !s.works);

    let tone: EditorialTone = "default";
    let tag: string | undefined;
    const ruleNames: string[] = [];

    if (alwaysBreaks.length) {
      tone = "focal";
      tag = "BREAKS";
      for (const b of alwaysBreaks) ruleNames.push(b.rule.name);
    } else if (maybeBreaks.length) {
      tone = "warn";
      tag = "MAY BREAK";
      for (const b of maybeBreaks) ruleNames.push(b.rule.name);
    } else if (s.lead) {
      tone = "link";
    } else if (s.group !== undefined) {
      const color = chart.colors[String(s.group)];
      if (color === "orange" || color === "pink") tone = "warn";
      else if (color === "blue" || color === "purple") tone = "link";
      else if (color === "teal") tone = "closed";
      else tone = "muted";
    }

    if (s.repeats) {
      hasDashedRepeat = true;
      if (!tag) tag = "CYCLE";
    }

    const detailParts: string[] = [];
    if (s.group !== undefined) detailParts.push(`phase: ${String(s.group)}`);
    if (alwaysBreaks.length) detailParts.push(`breaks ${alwaysBreaks.map((b) => b.rule.name).join(", ")}`);
    else if (maybeBreaks.length) detailParts.push(`may break ${maybeBreaks.map((b) => b.rule.name).join(", ")}`);
    if (s.lead) detailParts.push("on shortest bug path");
    if (s.repeats) detailParts.push("repeats forever");

    usedTones.add(tone);
    nodes.push({
      id: key,
      label,
      sublabel: ruleNames.length ? ruleNames.join(", ") : s.group !== undefined ? String(s.group) : undefined,
      tag,
      tone,
      dashed: s.repeats,
      start: startTargets.has(key),
      zone: parentZone,
      rules: ruleNames,
      detail: detailParts.join(" · ") || undefined,
    });
  }

  // Emit edges between leaf states (and map parent-collapsed entry arrows to first child)
  const edges: EditorialEdge[] = [];
  const edgeSeen = new Set<string>();
  const resolveTargets = (path: string[]): string[] => {
    const k = tupleKey(path);
    if (leafByKey.has(k)) return [k];
    const children = startFromParent.get(k);
    if (children?.size) return [...children].filter((ck) => leafByKey.has(ck));
    return region.states
      .filter((s) => s.path.length > path.length && path.every((p, i) => s.path[i] === p))
      .map((s) => tupleKey(s.path));
  };

  for (const e of drawn) {
    if (e.start) continue;
    const fromKeys = resolveTargets(e.from);
    const toKeys = resolveTargets(e.to);
    for (const fk of fromKeys) {
      for (const tk of toKeys) {
        const dedupe = `${fk}->${tk}::${e.label ?? ""}`;
        if (edgeSeen.has(dedupe)) continue;
        edgeSeen.add(dedupe);
        const fromNode = leafByKey.get(fk);
        const toNode = leafByKey.get(tk);
        const isBugPath = Boolean(fromNode?.lead && (toNode?.lead || (toNode?.breaks.length ?? 0) > 0));
        const isBreakTarget = Boolean(toNode?.breaks.some((b) => b.always));
        const tone: EditorialTone = isBreakTarget ? "focal" : isBugPath ? "link" : "muted";
        edges.push({
          from: fk,
          to: tk,
          label: e.label,
          tone,
          thick: isBugPath,
          rules: toNode?.breaks.map((b) => b.rule.name),
        });
      }
    }
  }

  const legend: EditorialSection["legend"] = [];
  if (usedTones.has("default") || usedTones.has("muted") || usedTones.has("closed")) {
    legend.push({ label: "Reachable state", tone: "default" });
  }
  if (usedTones.has("link")) {
    legend.push({ label: "Shortest bug path", tone: "link" });
  }
  if (usedTones.has("warn")) {
    legend.push({ label: "May break rule", tone: "warn" });
  }
  if (usedTones.has("focal")) {
    legend.push({ label: "Always breaks rule", tone: "focal" });
  }
  if (hasDashedRepeat) {
    legend.push({ label: "Liveness cycle", tone: "muted", dashed: true });
  }

  const regionTitle = region.name
    ? `Region: ${region.name}`
    : chart.regions.length > 1
      ? `Region ${idx + 1}`
      : "State Machine";

  return {
    id: `region-${idx}`,
    title: regionTitle,
    subtitle: `${region.states.length} states · ${edges.length} transitions · TLA+ Chart IR`,
    direction: "LR",
    nodes,
    edges,
    legend,
  };
}

export function renderTlaHtml(
  result: CheckResult,
  found: Bug[],
  chart: Chart,
  stories: Map<Bug, Story>,
): string {
  let stateCount = 0;
  let stepCount = 0;
  for (const r of chart.regions) {
    stateCount += r.states.length;
    stepCount += r.steps.length;
  }

  const holds: string[] = [];
  const brokenNames: string[] = [];
  const unchecked: string[] = [];
  for (const v of [...result.rules, ...result.properties]) {
    if (v.outcome === "holds") holds.push(v.rule.name);
    else if (v.outcome === "broken") brokenNames.push(v.rule.name);
    else unchecked.push(v.rule.name);
  }

  const metrics: EditorialMetric[] = [
    {
      label: "Model States",
      value: String(result.states.distinct || result.graph.states.size),
      note: `${result.graph.steps.length} transitions explored`,
    },
    {
      label: "Drawn Graph",
      value: `${stateCount} / ${stepCount}`,
      note: `${chart.regions.length} ${chart.regions.length === 1 ? "region" : "regions"}`,
    },
    {
      label: "Broken Rules",
      value: String(brokenNames.length),
      note: brokenNames.length ? brokenNames.join(", ") : "none",
      focal: brokenNames.length > 0,
    },
    {
      label: "Rules Hold",
      value: String(holds.length),
      note: holds.length ? holds.join(", ") : "none",
    },
  ];

  const cards: EditorialCard[] = found.map((bug) => {
    const steps = storySteps(must(stories, bug));
    return {
      title: bug.rule.name,
      tone: "focal",
      summary:
        bug.rule.kind === "property"
          ? `Liveness / temporal counterexample (${bug.path.length} steps):`
          : `Shortest invariant counterexample (${bug.path.length} steps):`,
      steps,
      note: bug.loop !== undefined ? `Loops back to step ${bug.loop}` : undefined,
      ruleName: bug.rule.name,
    };
  });

  const notes: string[] = [];
  if (holds.length) notes.push(`Holding invariants: ${holds.join(", ")}.`);
  if (unchecked.length) notes.push(`Rules not checked (state cap hit): ${unchecked.join(", ")}.`);
  if (chart.inside) notes.push(`${chart.inside} in-state transitions omitted (same chart label).`);
  if (chart.quiet) notes.push(`${chart.quiet} steps hidden by --view.`);
  if (chart.lie) notes.push(`${chart.lie} Rendered as nested parent states instead of regions.`);
  for (const n of chart.notes) notes.push(n);

  const sections = chart.regions.map((r, i) => buildRegionSection(r, chart, i));

  return renderEditorialHtml({
    title: chart.title || `${result.spec.module} Statechart`,
    eyebrow: `TLA+ Model Check · ${result.spec.module}`,
    subtitle: brokenNames.length
      ? `Model check found ${brokenNames.length} broken rule(s); counterexamples and reachable phases are rendered directly from the Chart IR.`
      : `All checked invariants hold across ${result.states.distinct || result.graph.states.size} reachable states.`,
    metrics,
    sections,
    cardsHeading: found.length ? "Broken Invariants & Shortest Paths" : undefined,
    cardsMeta: found.length ? `${found.length} counterexample(s) from report.md` : undefined,
    cards,
    notesHeading: "Model Scope & Notes",
    notes,
    transitionsHeading: "Full Transition Table (untruncated edge labels)",
    footerLeft: `${result.spec.module}.tla · Direct Chart IR → chart.html`,
    footerRight: "Offline editorial skin · 0 network requests",
  });
}
