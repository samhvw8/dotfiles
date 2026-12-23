# Flow Pitfalls & Proven Patterns

Load when auditing or designing forms, onboarding, auth, empty states, navigation/Back restoration, search/filters, checkout, or loading/SWR flows. Grades (`S`, `A`, `B`, `H`) live in [../SKILL.md](../SKILL.md). For CJK/IME input mechanics and CSS/ARIA component gates, also load [component-craft-and-ime.md](component-craft-and-ime.md).

## Contents
- Forms and inline validation
- Onboarding, authentication, and empty states
- Navigation and Back-button restoration
- Search and filters
- Checkout
- Loading, SWR, and weak-network resilience

## Forms and inline validation

| Pitfall (Wrong) | Failure Mode | Proven Fix (Right) |
|---|---|---|
| **Submit-only errors or red errors mid-keystroke in fresh fields** | Submit-only validation stops users at the end; premature keystroke errors punish users before they finish typing; sticky errors stay red after correction (**B**: Baymard). | **"Reward early, punish late":** validate on `blur` or expected length; once an error is active, **re-validate and clear live on every keystroke** (post-IME composition). Never pre-disable Submit; move focus to the first invalid field on submit (**B/H**). |
| **Generic `"Invalid input"` messages** | Stalls users trying to guess which rule failed (`98%` of sites in Baymard's lab benchmark) (**B**). | Emit **adaptive sub-rule errors** naming the exact unmet rule (e.g., `"Phone number needs 10 digits"` rather than `"Invalid phone"`). Never blame the user in copy (defer error wording to `attention-architecture`) (**B/H**). |
| **Placeholder-only labels** | Format rules vanish the moment focus enters the field, increasing mobile errors (**B**: Baymard). | Keep **persistent external top-aligned labels** (faster vertical scan in B2B forms too; reserve horizontal labels strictly for compact table filter bars) (**B/H**). |
| **Blocking `onpaste`, breaking password autofill, or composition hoops** | Security "Cobra Effect" breaks password managers and IME user dictionaries; rigid password rules drive returning-user abandonment (**S/B**: UK NCSC, Baymard). | **Never** block clipboard paste or split email around `@`; enforce length floors + breached-password checks instead of complex symbol hoops (**S/B**). |
| **Marking only required (or only optional) fields, or rigid punctuation rejection** | Users hesitate over unmarked fields or waste edits removing spaces/hyphens (**B**). | Mark **both** required and optional fields explicitly; accept loose formats on the backend or apply localized input masks (normalize CJK full-width digits/hyphens at submit/confirm, never mid-IME) (**B/H**). |
| **Multi-step wizards on complex cross-field B2B forms** | Slicing an ~80-field B2B form into 5 steps hides cross-section dependencies and surfaces Step-1 conflicts at Step 5 (**H**). | Use short linear steps for sequential B2C checkouts; use **single-page task-grouped sections** with jump-to-error summary, draft auto-save, and approver diff view for expert B2B forms (step only when Step `N` strictly gates Step `N+1`) (**H**). |
| **Async `Form` hydration bugs** | `initialValues` ignores late async data (`AntD #22372`), and `setFieldsValue` triggers false "unsaved changes" prompts (`AntD #33991`) (**S**). | Mount forms after async load resolves or hydrate via `setFields(..., touched: false)` / `resetFields()` (**H**). |

## Onboarding, authentication, and empty states

| Pitfall (Wrong) | Failure Mode | Proven Fix (Right) |
|---|---|---|
| **Front-loaded push tutorials and deck-of-cards carousels** | Users swipe through blindly without retaining instructions; harms first-task completion (**B**: NN/g). | Use **pull-revelation** contextual help triggered at the exact moment a feature is relevant (**H**). |
| **Screen-1 forced login walls** | Demands identity before demonstrating value, driving immediate drop-off (**B/H**). | Defer login to a **high-intent Bottom Sheet** (prioritize 3-carrier one-tap login in China; Apple/Google/magic link in EN markets) (**H**). |
| **Batch OS permission dialogs on launch** | Stacking 4–5 permission prompts causes blanket denial (**B**: NN/g). | Prime and request each permission **in context** right when the user invokes the feature that needs it (**B/H**). |
| **Blank empty states with no action** | Leaves first-time users staring at a dead end (**B**: NN/g). | Provide **one-click sample/demo data**, top-4 high-value shortcuts, or a safe interactive first-session sandbox (**H**). |

## Navigation and Back-button restoration

| Pitfall (Wrong) | Failure Mode | Proven Fix (Right) |
|---|---|---|
| **Hidden desktop hamburger navigation** | Slows desktop discovery and cuts nav usage (**B**: NN/g 6-site study). | Keep primary desktop navigation visible; on mobile use **3–5 labeled bottom tabs** (`<=4` recommended in CN super-apps). If a mobile drawer is required, label it `"Menu"` rather than a bare icon (**B/H**). |
| **Broken Back scroll restoration on `Load More` lists** | `>90%` of Load More implementations dump returning users back to the top of page 1 (**B**: Baymard). | Update URL/history state on `Load More` via `history.pushState` and restore scroll position + loaded item offset when returning (**S/H**). |
| **SPA full-screen overlays or `hashRouter` skipping history** | Pressing Back exits the app instead of closing a page-like view; conversely, pushing every tiny carousel swipe traps Back (**H**). | Push history entries for **page-like overlays** and detail sheets—never for micro-interactions or image carousels (**H**). |
| **Infinite `A -> B -> C` mobile stack nesting & Mini-Program stack corruption** | Deep nesting strands users; WeChat `onUnload` calling `redirectTo` corrupts the route stack top (**S**: WeChat Route Spec). | Flatten detail flows with sheets or a one-tap `×` return hatch; in Mini-Programs guard empty stacks with `getCurrentPages().length === 1` before calling `navigateBack` (**S/H**). |

## Search and filters

| Pitfall (Wrong) | Failure Mode | Proven Fix (Right) |
|---|---|---|
| **Omitting Applied Filter chips** | Users lose track of active constraints (`28%` of e-commerce sites in Baymard) and cannot undo one filter without resetting all (**B**). | Render removable **Applied Filter chips** + a `Clear All` action directly above the result list (**B/H**). |
| **Dead-end `"No Results"` pages** | Strands users on typos or over-constrained filter combinations (`~50%` of sites in Baymard) (**B**). | Run **relaxed query permutations** automatically and show 3–5 matching previews with one-click filter removal (**B/H**). |
| **Auto-apply scroll jumps & full-screen mobile filter takeover** | Auto-applying filters jumps scroll or blanks the viewport mid-selection (**B**: NN/g). | Use partial-width mobile filter trays with live sticky result counts and an explicit Apply button (or preserve scroll position strictly) (**B/H**). |
| **B2B header filters scrolling off-screen or resetting on Back** | Operators lose complex filter combinations every time they inspect a detail row (**H**). | Pin B2B filter bars with local table scroll containers, persist filter state in the route/URL, and support saved role views (**H**). |

## Checkout

| Pitfall (Wrong) | Failure Mode | Proven Fix (Right) |
|---|---|---|
| **Hidden shipping, taxes, and fees until the final step** | #1 abandonment driver (`40%` in Baymard's `70.22%` 50-study cart-abandonment pool) and risks drip-pricing enforcement (`FTC Act §5`, Japan Tokushoho; `16 CFR 464` specifically for live-event tickets & short-term lodging) (**S/B**). | Show **upfront total all-in price** and **calendar delivery date** early on product/cart views (**S/B**). |
| **Buried Guest Checkout / forced account creation** | `18%` abandon on forced accounts and `47%` of sites bury Guest Checkout (**B**: Baymard). | Make **Guest Checkout the top primary CTA**; offer 1-field password creation on the receipt page after payment succeeds (**B/H**). |
| **Exposed open promo-code box & expanded Address Line 2** | Open coupon inputs send buyers to Google hunting codes; exposed Address Line 2 halts users unnecessarily (**B**: Baymard). | Collapse **Address Line 2** and **promo-code inputs** behind low-prominence text toggles (`"+ Add promo code"`) (**B/H**). |
| **Split First/Last Name, inline Apply buttons on address steps, non-`MM/YY` card expiry** | Extra fields bloat checkout; users skip inline Apply buttons on address/shipping steps; month-name dropdowns mismatch physical cards and break `cc-exp` autofill (**B**: Baymard). | Use a single **Full Name** field (unless legal/carrier API requires split), **auto-save** address/shipping edits on the step CTA without inline Apply buttons, and prefer hosted payment elements (to stay in PCI-DSS SAQ A) or a single numeric **`MM / YY`** expiry input (`autoComplete="cc-exp"`) (**B/H**). |

## Loading, SWR, and weak-network resilience

| Interaction Class | Wrong (Pitfall) | Proven Fix (Right) |
|---|---|---|
| **Sub-100 ms responses** | Flashing a spinner for `20–80 ms` makes fast actions feel slower (**A/H**). | **`<100 ms`: show no loader** (**H**). |
| **Async passive reads & skeletons** | Frame-only skeletons look hung; immediate spinners strobe on fast cache hits; `"No records"` flashes during initial fetch (**H**). | Apply **`150–300 ms` show-delay + `200–500 ms` minimum dwell** (`spin-delay`) strictly on async reads; never show `"No records"` while `status === 'pending'` (**H**). |
| **User-triggered mutations (Submit / Save)** | Holding a finished mutation behind a `minDuration` feels sluggish; unguarded Submit on hanging 4G causes duplicate writes (**H**). | Show **`0 ms` instant pressed/disabled state**, delay only spinner decoration `150–300 ms`, **clear immediately on settle** (never dwell-hold), return the `invalidateQueries` Promise, and enforce **`requestToken` idempotency** (**H**). |
| **SWR / cache revalidation** | Collapsing cache state into one `isLoading` boolean blanks the list on every filter change or background refetch (**H**). | Branch **`pending`** (no data yet → skeleton) vs. **`fetching`** (stale/existing data → keep list visible and dim `placeholderData` subtly) (**H**). |
