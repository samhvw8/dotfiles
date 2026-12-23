# Evidence caveats

Load when a claim needs its evidence strength or before you build a rule on a famous effect. Grades (`S`, `A`, `B`, `H`) are in [../SKILL.md](../SKILL.md), which also carries the Tier 3 list. `P` numbers are internal: to a user, cite author and year.

**Answering "is this effect real?":** give the verdict first, then the one or two studies that decide it (author, year, design, size), what the effect still supports if anything, and what the user can honestly say or do instead. Say when you recall a figure from memory. Full appraisals, risk-of-bias verdicts and quotes stay in the research repository: `~/workspace/research/261107-attention-information-architecture/` (`reports/f1`–`j1`, `.okf/mechanisms/paper-appraisal-ledger.md`).

## Contents
- How to judge a claim
- Tiers with sources
- Citation index P01–P74

## How to judge a claim

1. **Find the design.** Meta-analysis or multi-lab replication > preregistered field test > single lab study > review or theory paper > practitioner blog. A neuroimaging finding shows where something happens, not that a design rule works.
2. **Check what was measured.** Sharing is not clicking; liking is not attention; recall in a lab is not retention on a platform; a model's predicted "importance" is not gaze.
3. **Check the sample's boundary.** Most of this evidence is English-speaking, Western, 1990s–2010s, often students or one publisher (Upworthy, NYT). Say so when you apply it to Vietnamese, B2B or a different platform.
4. **Look for the replication.** Many famous effects shrank or vanished (below). If you cannot find one, call it single-study (Tier 2), not a law.
5. **Do not trust a precise number that has no source.**

## Tiers with sources

### Tier 1: use freely

| Effect | Source | Boundary |
|---|---|---|
| Anchoring | Many Labs 1 (`P35`, Klein 2014) | Implausible anchors invite counterargument |
| Natural frequencies beat percentages for risk | `P48` Gigerenzer & Hoffrage 1995: Bayesian accuracy 15.9% → 45.8%; meta-analysis OR ≈ 7.6 (McDowell & Jacobs 2017) | One shared denominator |
| Endorsed defaults | `P43` Jachimowicz 2019 (d ≈ 0.68); field evidence (pensions, organ donation) | Bias-corrected nudge average is near zero (`P40` Maier 2022); defaults are the exception, not proof that nudges work |
| Concreteness | `P53` Packard & Berger 2020 (service replies: satisfaction and spend up); `P51`, `P52` | Abstract wording fits "why" framing (`P54`) |
| Narrative transportation | `P49b` van Laer 2014 (76 studies, r = .41 attitude) | Needs a real plot, not a one-line quote |
| High-arousal emotion raises sharing | `P55` Berger & Milkman 2012 (NYT most-emailed, 2008) | Sharing only. Clicks behave differently (`P14`) |
| Repetition raises belief | `P50` Dechêne 2010 | Belief, not attention. Repeating a myth strengthens it |
| A threat message needs a doable action | Tannenbaum et al. 2015 meta-analysis of fear appeals | Fear without a way to act can backfire |
| One all-in price | `P65` Thaler 1985 (combined losses hurt less); the trust cost of fees found late | Drip fees can raise short-term demand (Morwitz 1998), so the case is trust |
| Position beats angle in charts | Cleveland & McGill 1984; Heer & Bostock 2010 | Pies are acceptable for 2–3 part-to-whole slices |
| Seductive details hurt learning | `P31` Harp & Mayer 1998; Sundararajan & Adesope 2020 meta (small to moderate) | Tangents after the payoff are fine |
| Mayer's signaling, contiguity, redundancy | Mayer's multimedia principles; Schneider 2018 meta (signaling) | Learning content; captions are an accessibility need, not redundancy |
| Peak and end dominate remembered experience | `P34` Kahneman 1993; Alaybek et al. 2022 (Jan 2024 Corrigendum, OBHDP Vol. 180, 104278); Gutwin et al. CHI 2016 | Direction holds in retrospective evaluations, but quantitative meta-analytic estimates are contested (unresolved Jan 2024 coding dispute) and Gutwin Study 2 found zero effect on interactive enjoyment or replay—never neglect mid-flow friction |
| FFitts Law & touch targets | Bi, Li & Zhai CHI 2013 ($R^2 \ge 0.91$); Parhi et al. MobileHCI 2006 (9.2–9.6 mm thumb targets) | Finger touch adds absolute finger-pad variance; edge targets fail on touchscreens and multi-monitor borders (`interaction-craft`) |
| Steering Law | Accot & Zhai CHI 1997 ($T = a + b(A/W)$, $r^2 = 0.971\text{–}0.994$) | Constrained tunnels (cascading hover menus) scale linearly; requires directional safe polygons |
| Touch latency JNDs | Deber et al. CHI 2015 (N = 12, 8,556 trials: 11 ms direct drag, 55 ms indirect drag, 69 ms direct tap, 96 ms indirect tap) | Exact ms thresholds shift slightly with refresh rate, but direct-drag sensitivity is far tighter than classic 100 ms / 400 ms rules |
| Ovsiankina resumption | Ghibellini & Meier, Nature HSSC 2025 (67.00% resumption, N = 21) | Interrupted tasks drive resumption when a visible cue is shown; does **not** prove Zeigarnik memory recall |

### Tier 2: use inside the boundary and say it

| Effect | Source and caveat |
|---|---|
| Precise-number anchors | Janiszewski & Uy 2008, one paper; precise numbers raise credibility, round ones are easier to remember |
| "I" over "we" in service replies | `P56` Packard 2018 (retail emails + experiments). Extending it to landing pages or to Vietnamese pronouns is extrapolation |
| Specific negative words raise headline clicks | `P14` Robertson 2023, registered report on Upworthy: each negative word about +2.3% CTR, positive words lower it. Fear words *lowered* CTR, anger was null, sadness raised it. Headline length had a larger effect |
| English feed-headline patterns | Repo analysis of Upworthy's 2013–15 US social-news A/B tests (headline-patterns.md). English social headlines only |
| Questions in headlines | Won 31% of Upworthy pairs (English feed headlines; headline-patterns.md); Lai & Farbrot 2014 found self-referencing questions helped; Petty 1981 (`P64`, one lab study, N = 160): rhetorical questions help with weak involvement and hurt with high involvement |
| Endowed progress | Nunes & Drèze 2006, one car-wash study; credit real steps only |
| Daily-price framing | `P67` Gourville 1998: helped at about $1/day (marginal, p < .06), hurt at $4/day; cells of 15–25 people; 1998 dollars |
| Loss aversion | `P44` Brown 2024: λ about 1.5–2 depending on adjustment and elicitation; stake size had no clear effect in a later re-analysis. Use for endowment framing only |
| Decoy | `P45` Frederick 2014: 4 of 5 abstract numeric matrices, 0 of 27 perceptual; Yang & Lynn 2014: 11 of 91 |
| Choice overload | `P46` Chernev 2015 (N = 7,202): four independent moderators; Scheibehenne 2010: mean ≈ 0 |
| IKEA effect | `P47` Norton 2012: finished builds only |
| "I don't" vs "I can't" | `P57` Patrick & Hagtvedt 2012: the persistence study had N = 30; no independent replication found |
| Pratfall effect | Aronson 1966; Ein-Gar 2012: only after competence is shown |
| Syntax locality | `P61`–`P63` (Levy 2008, Jaeger 2010, Gibson 1998): direction is solid; "≤ 5 words subject to verb" is a heuristic |
| Interest needs novelty plus coping potential | `P23` Silvia 2008 (review); `P24` Hidi & Renninger 2006: catching interest does not hold it without relevance |

### Tier 3: never use as a claim or rationale

| Claim | Why |
|---|---|
| Ego depletion | `P38` Hagger 2016 multi-lab RRR: d ≈ 0.04 |
| Signing at the top raises honesty | Shu 2012, retracted |
| Money, flag and other social priming | `P35` Many Labs 1 failures; elderly priming failed in Doyen 2012 |
| Power posing | Ranehill 2015 failed replication |
| Pen-in-mouth facial feedback | Wagenmakers 2016 RRR null. Other facial-feedback methods show small effects (Coles 2022), so claim nothing for design |
| Unconscious thought theory | Nieuwenstein 2015 null |
| Rhyme-as-reason | De Keersmaecker 2021: d ≈ 0.02 |
| Red/blue raise accuracy or creativity | `P01` Mehta & Zhu 2009; Steele 2014 direct replication: color explained under 1% of variance |
| Disfluent fonts improve reasoning | Meyer et al. 2015: 17 studies, null |
| Identity nouns raise behavior ("be a voter") | `P58` Bryan 2011 (small samples); Gerber 2016 PNAS field replication, n = 4,468: 30.1% vs 31.1%, p = .45; two later nulls |
| Identifiable victim; "statistics kill sympathy" | Small 2007; Lee & Feeley 2016 meta r = .05; Maier 2023 registered report null |
| Fixed East vs West scanpaths | Chua 2005 not replicated (Rayner 2007; Evans 2009) |
| Dunning-Kruger quartile chart | `P72` Gignac & Zajenkowski 2020: an artefact of regression to the mean |
| Brain-mechanism names as proof of a style rule | MMN, amygdala, dopamine and V1 explanations in older drafts had no study linking them to the rule |
| "Limit menus to 7±2 items" (Miller's Law) | Disavowed by George Miller; visible menus rely on recognition, not unseen working-memory recall (`Cowan 4±1`) |
| Zeigarnik Effect improves memory recall | Ghibellini & Meier 2025 (N = 59): unbiased recall ratio 0.99 (N = 38, null) and inverts under anxiety/ego-threat; cite Ovsiankina resumption (67%) instead |
| Fixed "5 users = 85%" / "10±2 = 80%" usability sample-size guarantees | Schmettow CACM 2012 mathematically refuted Hwang & Salvendy (CACM 2010) due to visibility variance and incomplete-catalog bias; small rounds flush obvious blockers, not 80% coverage |
| Aesthetic-Usability excuses severe usability defects | Tuch et al. CHB 2012 (N = 80): zero post-use SUS boost ($\eta_p^2 = .001$) and reverses under poor usability (lowers aesthetics, $\eta_p^2 = .125$); Thielsch et al. PeerJ 2019 null on objective task performance |

## Citation index P01–P74

One ID, one paper. Grade: the strength of the finding as this skill uses it. When an ID and an author disagree anywhere, trust the author and year.

| ID | Paper | Finding used | Grade | Caveat |
|---|---|---|---|---|
| P01 | Mehta & Zhu 2009 | Red/blue task effects | T3 | Failed replication (Steele 2014) |
| P02 | Palmer & Schloss 2010 | Color preference follows liked objects | B | Weaker outside Western samples |
| P03 | Labrecque & Milne 2012 | Hue–brand personality links | B | Barely moves familiar brands |
| P04 | Schoenlein 2022 | Dark-is-more and meaning in color scales | A | No reaction times measured; for charts use `dataviz` |
| P05 | Braun 2025 | Light + high chroma reads positive | B | Single-hue ramps |
| P06 | Tuch 2012 | Prototypical, low-clutter pages look better in 50 ms | A | Prototypicality helps little on cluttered pages |
| P07 | Miniukovich & De Angeli 2015 | Clutter predicts first-impression aesthetics | B | Symmetry, white space, colour count not significant in full text |
| P08 | Baughan 2021 | JP vs US search speed on complex sites | B | No eye tracker; no grid manipulation; not a video study |
| P09 | Bylinskii 2017 | Titles draw the most importance clicks | B | BubbleView clicks, not gaze |
| P10 | Fosco 2020 (UMSI) | Importance model for designs | B | Not gaze; overpredicts titles |
| P11 | Dayama 2020 (GRIDS) | Layout optimizer, fewer alignment lines | B | One 12-element wireframe study |
| P12 | Putkonen 2025 | Missing targets cost most search time | B | Overall complexity explains little (R² ≈ .05) |
| P13 | Gruber 2014 | Curiosity improves recall of the answer | A | Spillover to unrelated items is weak (one-tailed) |
| P14 | Robertson 2023 | Negative words raise clicks | A | Fear lowered CTR; Upworthy only |
| P15 | Teixeira 2012 | Surprise focuses gaze; rising joy reduces ad skipping | B | 28 ads; templates are simulations |
| P16 | Cutting 2010 | Films drift toward 1/f shot lengths | B | No viewers measured; no link to ratings |
| P17 | Cohn 2013 | Visual narrative grammar (E-I-P-R) | B | Theory, no subjects in this paper |
| P18 | Reagan 2016 | Six emotional arc shapes | B | Download link weak |
| P19 | Boyd 2020 | Staging, progression, tension curves | B | Curves do not predict ratings |
| P20 | Zacks 2007 | Event boundaries are remembered better | A | Review |
| P21 | Zwaan 1995 | Situation-model dimensions | B | Two experiments |
| P22 | Segel & Heer 2010 | Narrative visualization genres | H | Taxonomy, no user study |
| P23 | Silvia 2008 | Interest = novelty + coping potential | B | Review, own lab |
| P24 | Hidi & Renninger 2006 | Catching interest ≠ holding it | A | Education settings |
| P25 | Lakatos 2019 | Neural entrainment | — | Mechanism only; no design rule |
| P26 | Bar & Neta 2006 | Curved objects preferred | B | N = 14; objects, not UI radii |
| P27 | Schloss & Palmer 2011 | Harmony tracks hue similarity | B | Concentric pairs |
| P28 | Ou 2004 (Part II) | Pair color emotion is additive | B | 19 observers |
| P29 | Wilms & Oberfeld 2018 | Saturation drives felt arousal | B | Self-report only; physiology weak |
| P30 | Palmer, Schloss & Sammartino 2013 | Aesthetics review | B | Self-citation heavy |
| P31 | Harp & Mayer 1998 | Seductive details hurt recall | A | Meta-analytic effect smaller than this paper's |
| P32 | Ou 2012 | Color mood universal, liking cultural | B | 8 countries |
| P33 | Vroomen & Keetels 2010 | AV integration window | B | Ranges vary by stimulus; use ITU-R BT.1359 for sync limits |
| P34 | Kahneman 1993 | Peak-end, duration neglect | A | Borderline p in original |
| P35 | Klein 2014 (Many Labs 1) | Anchoring holds; priming fails | A | — |
| P36 | Camerer 2016 | Economics replication rate | A | Context only |
| P37 | Camerer 2018 | Social-science replication rate | A | Context only |
| P38 | Hagger 2016 | Ego depletion null | A | — |
| P39 | Mertens 2022 | Nudge meta-analysis | B | Effects shrink after bias correction (`P40`, `P41`) |
| P40 | Maier 2022 | No evidence for nudges after bias correction | A | Defaults undecided |
| P41 | Szaszi 2022 | Nudge heterogeneity | A | — |
| P42 | DellaVigna & Linos 2022 | Nudge-unit trials: about +1.4 pp | A | Much smaller than academic papers |
| P43 | Jachimowicz 2019 | Defaults via endorsement and endowment | A | — |
| P44 | Brown 2024 | Loss aversion λ ≈ 1.5–2 | B | Depends on elicitation |
| P45 | Frederick 2014 | Decoy rarely works | A (for the null) | Numeric matrices only |
| P46 | Chernev 2015 | Choice-overload moderators | B | N = 7,202; mean small |
| P47 | Norton 2012 | IKEA effect | B | Finished builds only |
| P48 | Gigerenzer & Hoffrage 1995 | Natural frequencies | A | 15.9% → 45.8% |
| P49a | Gigerenzer & Gaissmaier 2011 | Simple heuristics | B | Review |
| P49b | van Laer 2014 | Narrative transportation | A | — |
| P50 | Dechêne 2010 | Illusory truth | A | Belief, not attention |
| P51 | Clark & Paivio 1991 | Dual coding | B | Review |
| P52 | Brysbaert 2014 | Concreteness norms (40k English words) | A | English only |
| P53 | Packard & Berger 2020 | Concrete service language pays | A | Service replies |
| P54 | Hansen & Wänke 2010 | Concrete statements seem truer | B | — |
| P55 | Berger & Milkman 2012 | Arousal drives sharing | A | Sharing, NYT, 2008 |
| P56 | Packard, Moore & McFerran 2018 | "I" beats "we" | B | Service context |
| P57 | Patrick & Hagtvedt 2012 | "I don't" beats "I can't" | B | N = 30 persistence study |
| P58 | Bryan 2011 | Identity nouns | T3 | Gerber 2016 null |
| P59 | Carpenter 2013 | "But you are free" meta | B | Weaker by email |
| P60 | Fillon, Souchet, Pascual & Girandola 2023 | BYAF re-meta | A (for weakness) | Low risk of bias: g = 0.11, CI crosses 0 |
| P61 | Levy 2008 | Surprisal slows reading | A | — |
| P62 | Jaeger 2010 | Optional "that" before dense clauses | A | — |
| P63 | Gibson 1998 | Long dependencies cost memory | A | No word-count cutoff |
| P64 | Petty, Cacioppo & Heesacker 1981 | Rhetorical questions × involvement | B | One study, N = 160 |
| P65 | Thaler 1985 | Mental accounting | A | — |
| P66 | Prelec & Loewenstein 1998 | Pain of paying; prepay for hedonic goods | B | — |
| P67 | Gourville 1998 | Pennies-a-day | B | Small cells; 1998 dollars |
| P68 | Shampanier 2007 | Zero price pulls demand | B | — |
| P69 | Slovic 2007 | Affect heuristic | A | — |
| P70 | Loewenstein 2001 | Risk as feelings | A | Fear needs a doable action |
| P71 | Rozenblit & Keil 2002 | Illusion of explanatory depth | A | Mechanisms, not facts |
| P72 | Gignac & Zajenkowski 2020 | Dunning-Kruger chart is an artefact | A | — |
| P73 | Camerer, Loewenstein & Weber 1989 | Curse of knowledge | A | — |
| P74 | Gilovich 2000 | Spotlight effect | A | — |
