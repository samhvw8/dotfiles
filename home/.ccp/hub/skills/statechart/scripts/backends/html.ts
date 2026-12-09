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
  type EditorialLegendItem,
  type EditorialMetric,
  type EditorialNode,
  type EditorialPage,
  type EditorialPhaseColor,
  type EditorialSection,
  type EditorialTone,
  PHASE_PALETTE,
  renderEditorialHtml,
  renderEditorialSvg,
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

function buildRegionSection(
  region: Region,
  chart: Chart,
  idx: number,
  ruleCodes: Map<string, string>,
  bugNodeBadges: Map<string, Set<string>>,
  bugEdgeBadges: Map<string, Set<string>>,
): EditorialSection {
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

  // Preserve phase colors from chart.colors for healthy states; reserve formal tones for breaks/mayBreak
  const nodes: EditorialNode[] = [];
  const usedTones = new Set<EditorialTone>();
  const phaseLegend = new Map<string, EditorialPhaseColor>();
  let hasStartNode = false;
  let hasHealthyUncolored = false;
  let hasDashedRepeat = false;

  for (const s of region.states) {
    const key = tupleKey(s.path);
    const parentZone = s.path.length > 1 ? s.path.slice(0, -1).join(" · ") : undefined;
    const label = s.path[s.path.length - 1];

    const alwaysBreaks = s.breaks.filter((b) => b.always);
    const maybeBreaks = s.breaks.filter((b) => !b.always && !s.works);

    let tone: EditorialTone = "default";
    let phaseColor: EditorialPhaseColor | undefined;
    let tag: string | undefined;
    const ruleNames: string[] = [];
    const nodeBadges = new Set<string>(bugNodeBadges.get(key) ?? []);

    const rawColor = s.group !== undefined ? chart.colors[String(s.group)] : undefined;
    if (rawColor && rawColor in PHASE_PALETTE) {
      phaseColor = rawColor as EditorialPhaseColor;
    }

    if (alwaysBreaks.length) {
      tone = "focal";
      tag = "BREAKS";
      for (const b of alwaysBreaks) {
        ruleNames.push(b.rule.name);
        const code = ruleCodes.get(b.rule.name);
        if (code) nodeBadges.add(code);
      }
    } else if (maybeBreaks.length) {
      tone = "warn";
      tag = "MAY BREAK";
      for (const b of maybeBreaks) {
        ruleNames.push(b.rule.name);
        const code = ruleCodes.get(b.rule.name);
        if (code) nodeBadges.add(code);
      }
    } else if (s.group !== undefined && phaseColor) {
      phaseLegend.set(String(s.group), phaseColor);
    } else {
      hasHealthyUncolored = true;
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

    const isStart = startTargets.has(key);
    if (isStart) hasStartNode = true;

    usedTones.add(tone);
    const orderedBadges = [...nodeBadges].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
    nodes.push({
      id: key,
      label,
      sublabelLines: ruleNames.length ? ruleNames : s.group !== undefined ? [String(s.group)] : undefined,
      tag,
      badges: orderedBadges.length ? orderedBadges : undefined,
      tone,
      phaseColor,
      dashed: s.repeats,
      start: isStart,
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
        const isBreakTarget = Boolean(toNode?.breaks.some((b) => b.always));
        const edgeBadges = new Set<string>(bugEdgeBadges.get(`${fk}->${tk}`) ?? []);
        if (isBreakTarget && toNode) {
          for (const b of toNode.breaks) {
            if (b.always) {
              const code = ruleCodes.get(b.rule.name);
              if (code) edgeBadges.add(code);
            }
          }
        }
        const isBugPath = Boolean((fromNode?.lead && (toNode?.lead || (toNode?.breaks.length ?? 0) > 0)) || edgeBadges.size > 0);
        const tone: EditorialTone = isBreakTarget ? "focal" : isBugPath ? "link" : "muted";
        const orderedEdgeBadges = [...edgeBadges].sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
        edges.push({
          from: fk,
          to: tk,
          label: e.label,
          badges: orderedEdgeBadges.length ? orderedEdgeBadges : undefined,
          tone,
          thick: isBugPath,
          rules: toNode?.breaks.map((b) => b.rule.name),
        });
      }
    }
  }

  let hasEndNode = false;
  if (nodes.length > 1) {
    const outCount = new Map<string, number>();
    for (const ed of edges) {
      outCount.set(ed.from, (outCount.get(ed.from) ?? 0) + 1);
    }
    for (const node of nodes) {
      if (!node.start && (outCount.get(node.id) ?? 0) === 0) {
        node.end = true;
        hasEndNode = true;
      }
    }
  }

  const legend: EditorialLegendItem[] = [];
  if (hasStartNode) {
    legend.push({ label: "Initial state", tone: "default", kind: "start" });
  }
  if (hasEndNode) {
    legend.push({ label: "Terminal state", tone: "default", kind: "end" });
  }
  for (const [groupName, pColor] of phaseLegend) {
    legend.push({ label: groupName, tone: "default", phaseColor: pColor });
  }
  if (!phaseLegend.size || hasHealthyUncolored) {
    if (usedTones.has("default") || usedTones.has("muted") || usedTones.has("closed")) {
      legend.push({ label: "Reachable state", tone: "default" });
    }
  }
  if (edges.some((e) => e.tone === "link")) {
    legend.push({ label: "Shortest bug path", tone: "link", kind: "edge", thick: true });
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

export function buildTlaPage(
  result: CheckResult,
  found: Bug[],
  chart: Chart,
  stories: Map<Bug, Story>,
): EditorialPage {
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

  const cards: EditorialCard[] = [];
  const ruleCodes = new Map<string, string>();
  found.forEach((bug, i) => {
    const code = `R${i + 1}`;
    ruleCodes.set(bug.rule.name, code);
    const steps = storySteps(must(stories, bug));
    cards.push({
      title: `${code} · ${bug.rule.name}`,
      tone: "focal",
      summary:
        bug.rule.kind === "property"
          ? `Liveness / temporal counterexample (${bug.path.length} steps):`
          : `Shortest invariant counterexample (${bug.path.length} steps):`,
      steps,
      note: bug.loop !== undefined ? `Loops back to step ${bug.loop}` : undefined,
      ruleName: bug.rule.name,
    });
  });

  // Map each bug code (R1, R2, ...) to the states and edges visited along its shortest trace
  const sections = chart.regions.map((r, i) => {
    const bugNodeBadges = new Map<string, Set<string>>();
    const bugEdgeBadges = new Map<string, Set<string>>();
    const leafKeys = new Set(r.states.map((s) => tupleKey(s.path)));
    for (const bug of found) {
      const code = ruleCodes.get(bug.rule.name);
      if (!code) continue;
      const story = must(stories, bug);
      let prevKey: string | undefined;
      for (const entry of story) {
        const path = entry.state[r.name];
        if (!path?.length) continue;
        // Resolve exact leaf state matching path prefix if needed
        let k = tupleKey(path);
        if (!leafKeys.has(k)) {
          const matched = r.states.find(
            (s) => s.path.length <= path.length && s.path.every((p, idx2) => path[idx2] === p),
          );
          if (matched) k = tupleKey(matched.path);
        }
        if (leafKeys.has(k)) {
          let set = bugNodeBadges.get(k);
          if (!set) bugNodeBadges.set(k, (set = new Set()));
          set.add(code);
          if (prevKey && prevKey !== k) {
            const ek = `${prevKey}->${k}`;
            let eset = bugEdgeBadges.get(ek);
            if (!eset) bugEdgeBadges.set(ek, (eset = new Set()));
            eset.add(code);
          }
          prevKey = k;
        }
      }
    }
    return buildRegionSection(r, chart, i, ruleCodes, bugNodeBadges, bugEdgeBadges);
  });

  const notes: string[] = [];
  if (holds.length) notes.push(`Holding invariants: ${holds.join(", ")}.`);
  if (unchecked.length) notes.push(`Rules not checked (state cap hit): ${unchecked.join(", ")}.`);
  if (chart.inside) notes.push(`${chart.inside} in-state transitions omitted (same chart label).`);
  if (chart.quiet) notes.push(`${chart.quiet} steps hidden by --view.`);
  if (chart.lie) notes.push(`${chart.lie} Rendered as nested parent states instead of regions.`);
  for (const n of chart.notes) notes.push(n);

  return {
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
  };
}

export function renderTlaHtml(
  result: CheckResult,
  found: Bug[],
  chart: Chart,
  stories: Map<Bug, Story>,
): string {
  return renderEditorialHtml(buildTlaPage(result, found, chart, stories));
}

export function renderTlaSvg(
  result: CheckResult,
  found: Bug[],
  chart: Chart,
  stories: Map<Bug, Story>,
): string {
  const page = buildTlaPage(result, found, chart, stories);
  const slug =
    page.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "statechart";
  return renderEditorialSvg(page.sections, slug).svg;
}
