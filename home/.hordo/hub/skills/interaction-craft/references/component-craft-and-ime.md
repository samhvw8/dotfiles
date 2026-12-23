# Component Craft, CJK/IME Ergonomics & Density Calibration

Load when implementing or reviewing CSS/ARIA interactive components, hit targets, hover menus, CLS/scroll-lock, focus/Escape stacking, virtual tables, CJK/IME inputs, or EN/ZH/JA density and script typography. Grades (`S`, `A`, `B`, `H`) live in [../SKILL.md](../SKILL.md).

## Contents
- Design-engineering and component craft gates
- CJK and IME input ergonomics
- EN / ZH / JA density and script typography calibration

## Design-engineering and component craft gates

### Hit targets and pointer geometry
- **Invisible hit-target expansion (S/H):** Keep icons visually crisp (`16–20 px`) while expanding tap zones to `>=44 px` (or `>=24 px` AA floor, WCAG 2.2 SC 2.5.8). Use centered explicit dimensions rather than `inset: -12px`, because `box-sizing: border-box` with a `1 px` border shrinks the padding box (`18 px -> 16 px`, making `inset: -13px` yield `42 px` instead of `44 px`), and add a near-transparent painted fill (`alpha 0.001`) so WebKit reliably hit-tests the pseudo-element:
  ```css
  .icon-btn { position: relative; touch-action: manipulation; overflow: visible; }
  .icon-btn::after {
    content: ""; position: absolute; top: 50%; left: 50%;
    width: 44px; height: 44px; transform: translate(-50%, -50%);
    background: rgba(0, 0, 0, 0.001);
  }
  ```
  Verify no ancestor clips the pseudo-element with `overflow: hidden`, and verify adjacent siblings' `::after` boxes do not overlap. Set `pointer-events: none` on purely decorative overlays. Blur mouse-triggered icon clicks (`if (e.detail > 0) btn.blur()`) when a focus ring would confuse which moving target is active; keep `:focus-visible` strictly for keyboard focus.
- **Concentric radii & optical alignment (H):** Match nested corners with `R_outer = R_inner + padding + outerBorderWidth` (stop forcing concentricity when `padding > ~24 px`). Shift play triangles `+1–2 px` toward the apex, and trim icon-side button padding by `2 px` using logical properties (`padding-inline-start`).

### Hover menus, safe polygons, and tooltip grouping
- **Safe polygons without deadlocks (A/H):** For cascading hover submenus, combine opposite-side `1 px` exit + rectangular trough bridge + even-odd ray-casting aim polygon **plus** velocity floor (`cursorSpeed < 0.1 px/ms`) and `40 ms` idle cutoff (`Floating UI safePolygon.ts`). Without the velocity/idle cutoff, diagonal hover menus deadlock (`Radix #2935`). Test diagonal traversal when portals use `keepMounted` (`Base UI #4722`).
- **Tooltip grouping (H):** Delay the first tooltip (`delayDuration: 700 ms`) so casual pointer sweeps stay quiet, then let adjacent tooltips open faster (`skipDelayDuration: 300 ms`) while scanning a toolbar.
- **Hybrid-device input safety (S):** Never assume `@media (hover: hover)` means no touch (Surface laptops report `fine + hover` even on touch; iPad + mouse reports `coarse + none`, W3C MQ4 §7.2). Build click/tap + keyboard interaction first; layer hover intent strictly on `event.pointerType === 'mouse'`.

### Zero CLS, width stability, and scroll-lock
- **Media & font metrics (S/H):** Set explicit `width` and `height` on `<img>` and `<picture><source>` matching `srcset` aspect ratios. Match webfont fallbacks with `ascent-override`, `descent-override`, `line-gap-override`, and `size-adjust` (or `font-display: optional`).
- **Button and timer width lock (H):** Never shift `font-weight` on `:hover`. Lock loading buttons and counters with `font-variant-numeric: tabular-nums` and single-cell CSS Grid stacking:
  ```css
  .btn { display: inline-grid; place-items: center; }
  .btn > .label, .btn > .spinner { grid-area: 1 / 1; }
  .btn[data-loading="true"] > .label { visibility: hidden; }
  ```
- **Zero-jump interactive controls (H):** **Never** right-align sliders, steppers, or toggle buttons next to variable-width badges inside a wrapping flex header; as the readout text widens or shortens (e.g., `"1.0× · Ambiguous"` → `"1.8× · Clear clusters"`), the slider handle jumps horizontally under the pointer. Place continuous controls in a dedicated left-aligned toolbar row, lock readout widths (`min-width` / `width` + `tabular-nums`), and give preview stages a fixed `min-height`.
- **Single-mechanism scroll-lock rule (S):** **Never** combine `html { scrollbar-gutter: stable }` with JS body-padding scroll-lock (`Radix #3251`, `Element Plus #16844`)—it creates a `15 px` leftward double-shift on Windows. Pick strictly one mechanism (either `scrollbar-gutter: stable` with JS body-padding disabled, or JS scroll-lock compensation alone) and verify with always-visible classic scrollbars at `125–150%` Windows DPI.
- **Theme-toggle transition suppression (H):** Prevent stale color transitions during light/dark switches by injecting `* { transition: none !important; }`, toggling the theme class, forcing a synchronous `getComputedStyle(document.body).opacity` flush, and removing the style tag.

### Focus, keyboard, overlays, and enterprise tables
- **Focus visibility (S):** Style `:focus-visible` with `>=3:1` contrast (WCAG 1.4.11). Never strip `:focus { outline: none }` globally without a visible `:focus-visible` replacement.
- **Roving `tabindex` vs. `aria-activedescendant` (S):** Default composite widgets (toolbars, tablists, menus, grids) to **roving `tabindex`** (`0` on active item, `-1` on siblings). Use `aria-activedescendant` (plus manual `scrollIntoView`) **only** when DOM focus must stay on an `<input>` (combobox/autocomplete) or inside a recycled virtual list.
- **Nested overlay Escape tree & portal focus traps (S/H):** Register stacked overlays in one tree (`<FloatingTree>` or top-of-stack manager) so `Escape` closes **only the leaf layer** (`Floating UI #1977`, `Element Plus #7162`) and restores focus to the next dialog or invoking trigger—never `document.body` (`AntD #29892`). Watch modal focus traps stealing typing from body-portaled Dropdowns/Popovers (`AntD 6.2 #56782`: set `focusable={{ trap: false }}` or mount inside the modal via `getPopupContainer`).
- **Reduced motion (S):** Gate spatial motion behind `@media (prefers-reduced-motion: no-preference)` (progressive enhancement); preserve static/opacity state feedback.
- **Enterprise virtual table guards (H/S):**
  - Test virtual tables at Windows `125–150%` DPI scaling for subpixel row jitter (`AntD #54881`).
  - Wrap custom virtual row components in `forwardRef` (`AntD #58409`).
  - Bind explicit `:row-key` on `el-table-v2` dynamic row heights (otherwise silently fails without an `"id"` field, `Element Plus #13977`).
  - Avoid `<Typography ellipsis={{ tooltip: true }}>` inside high-row tables (`AntD #57294` layout thrashing).
  - Remember `antd Table` `scroll.y` splits `<thead>` and `<tbody>` into separate tables, breaking WCAG table semantics (`AntD #53819`); inspect accessibility requirements before enabling it.
  - Note `AntD v6 Space.Compact` breaks `<Form.Item>` two-way binding after `addonBefore`/`addonAfter` removal (`#56729`, still open).

## CJK and IME input ergonomics

Treat IME composition as a first-class state machine (`compositionstart -> compositionend`), not an afterthought:

1. **Ban HTML `maxlength` on CJK inputs (S):** UTF-16 `maxlength` truncates intermediate kana/pinyin (e.g., `とうきょうと` before it converts to `東京都`). Render a visible counter and validate overage post-composition instead (MDN `maxlength`, DADS).
2. **Never mutate or regex-strip on `onChange` (S):** Stripping characters mid-composition wipes full-width digits (`１２３`) and breaks SKK/ATOK markers. Gate all value normalization, counters, and remote `Select` `onSearch` (`AntD #49047`, `Input.OTP` Windows Microsoft Pinyin duplication `#54593`) on `compositionstart -> compositionend`.
3. **Guard Safari IME Enter confirmation (S: WebKit `#165004`):** Safari fires `keydown` (`key === 'Enter'`) with `event.isComposing === false` immediately after `compositionend`, accidentally submitting forms. **Never call `e.preventDefault()` while `e.nativeEvent.isComposing` is `true`** (it can cancel IME candidate confirmation); instead, either return early before a custom `submit()` call or, inside `<form onSubmit>`, call `e.preventDefault()` **only** on Safari's trailing post-`compositionend` `Enter`:
   ```ts
   // Custom keydown submit handler (early return — never preventDefault while composing):
   if (e.nativeEvent.isComposing || e.keyCode === 229) return;
   // Native <form> guard (Chrome IME guide): track compositionEndTs on compositionend
   // and call e.preventDefault() ONLY when !e.nativeEvent.isComposing && (e.keyCode === 229 || e.timeStamp - compositionEndTs < 50)
   ```
4. **Normalize at submit/confirm, not `onBlur` or `onChange` (B/H: DADS):** Convert full-width digits/alphanumerics to half-width and strip hyphens at submit or confirmation review rather than silently rewriting text while users edit.
5. **Never put `aria-live` or `role="alert"` on inline field errors (S/B: DADS):** Live regions interrupt screen readers mid-typing. Bind static inline errors via `aria-describedby` and announce error summaries on submit.
6. **Prevent async `Select` race conditions (H):** Pair remote `onSearch` with a monotonic `fetchRef` counter or `AbortController` (`AntD PR #29414`) so stale pinyin/kanji responses never overwrite newer results.

## EN / ZH / JA density and script typography calibration

Never export Western minimalism blindly—calibrate density and typography by script, culture, and audience:

| Axis | Western / Latin Default | Chinese / Japanese Adaptation | Hard Boundary |
|---|---|---|---|
| **Information density** | Generous whitespace, minimal chrome, single-purpose flows | **Structured high density** (boxed modules, `金刚区` icon grids, upfront specs, `ポイ活` point math, B2B tables) builds trust and discovery speed | Drop to low-clutter simplicity for **elderly/novice modes** (`Ubie` ATM/Washlet button grids cut physician intake time to `~1/3` across 6 hospitals), single-decision checkouts, and focused input zones. |
| **Confirmation screens (`確認画面`)** | Skip extra review steps on simple lead forms | Remove `確認画面` on reversible `<=6`-field lead/content forms (pair with inline validation + explicit submit verb + auto-reply); **keep** on EC checkout (Tokushoho `特定商取引法`) and `ワンクッション` high-risk B2B actions | Always tie removal to reversibility and low blast radius. |
| **Script typography & line length** | `60–75 ch` measure; `1.1` headings; `text-wrap: balance` | Japanese: **`~35–40` full-width chars/line**, **`>=16 px` body floor** (`>=14 px` secondary), **`line-height: 1.5–1.75`** prose (**`1.2–1.3`** admin tables), **ban synthetic italic** (`font-style: italic` distorts kanji/kana), Windows `@font-face local("Yu Gothic Medium")`, `text-autospace: normal` (reset on `pre`/`code`/`input`), `<html lang="ja">` | Restrict `word-break: auto-phrase` strictly to **short headings** paired with `overflow-wrap: anywhere`—on body copy it widens line rag from `11 px` to `65 px`. |
