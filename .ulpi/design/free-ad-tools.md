# Free ad tools — spec (2026-12-01)

> Binds to `.ulpi/design/DESIGN.md`. Site owner = bizmkt (URLs, copy rules, links, measurement). Source of truth for the tag
> lines and the money rules = the internal app spec ("app spec" below: tag lines section and profit contract section).

## 0. Scope
- Two static English pages. No login, no storage, no network request with input values, no measurement code.
  - `/shopify-tools/break-even-roas-calculator/`
  - `/shopify-tools/utm-builder/`
- Shared files: `/assets/adtools/ad-tools.js` (pure functions, no DOM, also loadable in Node) and
  `/assets/adtools/ad-tools.css` (page-scoped classes, prefix `at-`).
- Not touched: home, `/tools/` hub, `sitemap.xml`, `site.css`, `tokens.css`, `app-ads.txt`, `.well-known`.
  Home link line and sitemap lines = bizmkt branch `site-free-tools-links-2612`.
- No file has YAML front matter. Jekyll then copies the file as it is and does not run Liquid on `{{campaign.name}}`.
- Footer line on both pages: "Made by LeoWorks, makers of Gratis and LimitKit on the Shopify App Store." No link.
  No mention of an unpublished app.

## 1. Users and job
- A Shopify store owner who runs Meta or Google ads and does not have an analyst.
- Calculator job: "What ROAS do I need so an ad order does not lose money?"
- Builder job: "What do I paste, and where, so Shopify records which ad an order came from?"

## 2. Page skeleton (both pages)
1. `header.nav`: brand left, one link right to the other tool.
2. Hero: eyebrow "Free tool", h1, one lead sentence, one line "Runs in your browser. Nothing you type is sent anywhere."
3. Tool area (the one focal point).
4. Explainer sections in a raised band and a plain band: how it works, limits, questions.
5. Cross link card to the other tool.
6. Footer.

Layout families: hero (single column) · tool area (two columns from 900 px: inputs left, ink result panel right and sticky)
· explainer (prose 68ch) · steps (`ol.steps`) · question list (`details`).

## 3. Break-even ROAS calculator

### 3-1. Money rules (must match the app spec profit contract)
- Sales S = price − discount. Tax and shipping charged to the customer are not part of S.
- Costs per order: product cost C (required). Optional: shipping you pay H, payment fee rate r (% of S), fixed fee F.
- Margin before ads M = S − C − H − r·S − F.
- Break-even ROAS = S ÷ M. Break-even cost per order (CPA) = M.
- With H = 0, r = 0, F = 0 the result equals S ÷ (S − C), the app spec definition (Sales − product cost − spend = 0).
- Optional goal: keep p % of S as profit. Target ROAS = S ÷ (M − p·S). Highest cost per order = M − p·S.
- Fee note on the page: the fee is counted on product sales; real fees also apply to tax and shipping the customer pays.

### 3-2. Inputs
| Group | Field | Control | Default | Rule |
|---|---|---|---|---|
| Your order | Currency | select (USD, EUR, GBP, CAD, AUD, TRY, JPY, Other) | USD | formatting only |
| Your order | Selling price | text, `inputmode=decimal` | empty | > 0, required |
| Your order | Discount per order | text | empty = 0 | ≥ 0 and < price |
| Your order | Product cost | text | empty | ≥ 0, required |
| More costs (optional, `details`, closed) | Shipping you pay | text | 0 | ≥ 0 |
| More costs | Payment fee % | text | 0 | 0 to < 100 |
| More costs | Fixed fee per order | text | 0 | ≥ 0 |
| Goal (optional, same `details`) | Profit to keep, % of sales | text | empty | 0 to < 100 |
- Amount parsing accepts "12.50", "12,50", "1,234.50", "1.234,50", spaces. Anything else = field error "Enter a number."
- Each input has a visible `label`, a hint line linked with `aria-describedby`, and an error line (`role="alert"` is not used;
  the error text is in the described-by node and the input gets `aria-invalid`).
- Calculation runs on every `input` event. No submit button. One secondary button "Clear".

### 3-3. Result panel (ink panel, `aria-live="polite"`, `role="status"`)
| State | Shown |
|---|---|
| Empty (price or cost missing) | "Enter a selling price and a product cost." Figures show "—". |
| Field error | Same as empty, plus the field's own error line. |
| OK | Big figure "2.50" + "break-even ROAS" · line "That is 250%. To break even, ads must bring 2.50 times their cost in product sales." · "Break-even cost per order $20.00" · "Margin before ads 40.0%" · the split bar. |
| No break-even (M ≤ 0) | "No break-even point." + "This order loses $3.00 before any ad spend. Ads cannot make it profitable at this price and cost." No ROAS figure. |
| Goal reachable | Second block: "To keep 15%: target ROAS 4.00 · highest cost per order $12.50". |
| Goal not reachable (M − p·S ≤ 0) | "A 45% profit goal is higher than the 40.0% margin before ads." |
- Split bar: one horizontal bar of S split into product cost, shipping, fees, and "left for ads and profit". Segments use ink
  tints on the dark panel (white at 28 %, 44 %, 60 % opacity, last segment gold). Text legend below with the amounts, so the bar
  is not the only carrier of the information. `role="img"` with an `aria-label` that lists the four amounts.
- ROAS shows 2 decimals. Above 99.99 show "100+" and the exact CPA.

### 3-4. Explainer copy blocks
- "How the number is made": the formula in words, then with the visitor's numbers.
- "Which ROAS to compare it with": the ad platform's ROAS can count tax and shipping in the purchase value. Compare like with
  like: this page uses product sales after discounts.
- "Break-even is a floor, not a goal."
- Questions (`details`): ROAS vs cost per order · why tax is left out · refunds (not included; lower the price by your refund share).

## 4. UTM builder

### 4-1. Strings (byte-for-byte from the app spec; asserted in the Node test)
- Meta, ID key: `utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.id}}&utm_content={{ad.id}}&utm_term={{adset.id}}`
- Meta, name key: `utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&utm_term={{adset.name}}`
- Google: `utm_source=google&utm_medium=cpc&utm_campaign={campaignid}&utm_content={adgroupid}`
- Only Meta and Google. No other channel until it is measured.
- Meta default selection on this page = ID. Both stay selectable. (The app's own default is a separate, open decision; this page does not set it.)

### 4-2. Tool area
- Two channel cards, Meta then Google. Each card:
  1. Title + one line "Where it goes".
  2. Meta only: segmented radio "Match ads by" — "Ad ID" / "Ad name", with one hint line that changes with the choice.
     - ID: "IDs stay the same when you rename an ad. Add the ID columns when you export a report."
     - Name: "Names are easy to read. If you rename an ad, old and new orders no longer match."
  3. The line in a read-only field (`at-line`, monospace, wraps, whole text selected on focus) + ink pill button
     "Copy Meta line" / "Copy Google line".
  4. `ol.steps`: the paste path. Meta: Ads Manager → open the ad → Tracking → URL parameters → paste, no "?" at the start.
     Google: Admin → Account settings → tracking section → Final URL suffix → paste once for the whole account
     (Google Ads Help "Add a Final URL suffix", checked 2026-12-01).
  5. A small table "What Shopify records": tag → what it holds.
- Copy button states: default → "Copied" for 2 s (button text + polite live region) → default. If `navigator.clipboard`
  rejects or is missing: select the field text and show "Press Ctrl+C or Cmd+C to copy."
- Optional check (below the cards, one input): "Paste a landing page URL to see the full link". Output = URL + `?` or `&` +
  line, for both channels, in read-only wrapped lines. States: empty (hidden output) · invalid ("Enter a full URL that starts
  with https://") · URL that already has `utm_` parameters (warning: "This URL already has UTM tags. Remove them from the
  URL so they are not sent twice.") · fragment `#…` kept at the end.
- The inverse panel on this page = the "Why Google needs this" fact panel (see 4-3), not a result.

### 4-3. Facts allowed on the page (each with how it was measured)
- Source: internal test record (2026-11-30). Wording: "In our test on a Shopify development store
  (November 2026, 7 test orders)".
  - 6 of 6 orders from links with these tags kept all tag values on the order.
  - 1 order from a link with only `gclid` had no UTM values and its source was recorded as direct.
  - Tag values are stored decoded (spaces, accents, symbols as typed).
  - The visit data was ready about 15 minutes after the order.
- Stated as a limit: test links were opened directly, not from a live ad click. One store, one test.
- Google note: Performance Max uses asset groups; match by campaign ID; the ad group value can be empty.

### 4-4. Explainer copy blocks
- "Why Google needs this" (ink panel) · "Check that it works" (`ol.steps`: click your own ad preview link or open the full
  link → open the next ad order in Shopify admin → Conversion summary → View conversion details → full sessions; Shopify Help
  "Conversion summary", checked 2026-12-01)
  · "If you already use UTM tags" (keep them; do not send two sets) · questions (`details`).

## 5. Shared JS contract (`window.LeoAdTools`, also `module.exports`)
- `parseAmount(text) → number | null` (null = empty) or `NaN` (not a number).
- `breakEven({price, discount, cost, shipping, feePct, feeFixed, goalPct}) → {status, sales, margin, marginPct, roas, cpa, parts, goal}`
  with `status` ∈ `incomplete | invalid | ok | loss`; `goal` = `null | {status: ok|unreachable, roas, cpa}`; `errors` map by field.
- `utmLine(channel, key) → string` · `UTM_LINES` constant · `appendLine(url, line) → {ok, url, hasUtm} `.
- No dependency, no DOM, no network. An app may copy the file.

## 6. Accessibility
- One `h1`; sections use `h2`. Skip link to `#main`.
- All controls reachable by Tab in visual order. `details` summaries are native. Radio group = `fieldset` + `legend`.
- Result panel = `role="status"` `aria-live="polite"`; it is updated at most once per input event.
- Contrast: see DESIGN.md table. On the ink panel: white text 17.6:1, 72 % white 9.6:1, gold 10.9:1.
- Targets ≥ 44 px (inputs 48 px high). Reduced motion: no transitions.
- 400 px: single column, result panel after the inputs (not sticky), code lines wrap (`overflow-wrap:anywhere`).

## 7. Pre-Flight result
- Identity lock: only DESIGN.md values. Off-system values 0 (white opacity steps on the ink panel are tints of the
  `onInverse` token). One accent, one radius scale, one family + mono.
- Anti-slop: no gradient text, no glow, no three equal cards, no numbered eyebrows, no invented numbers (sample result
  figures in this spec are examples of format, the page starts empty). Visible copy uses no em dash except the title
  separator required by the site title rule.
- Signature present: gold-dot eyebrow + the single ink panel per page.
- States: empty, field error, ok, loss, goal ok, goal unreachable; copy ok / copy fallback; URL empty / invalid / has UTM.
- Layout families ≥ 3 (hero, two-column tool, prose, steps, question list).
- Cognitive load: 4 fields in the first group; the optional 4 are behind one `details`. One primary action per card (Copy).
- Scores (0–4): distinctiveness 3 · hierarchy 3 · consistency 4 · accessibility 3 · states 4 · copy 3 · restraint 4 · motion 3 = 27/32.
  Change at the gate: the first draft put all 8 calculator fields in one list; they were split into "Your order" and an
  optional closed group, because 8 fields in one group breaks the load rule.

## 8. Build handoff
- Builder: the session that wrote this spec (no separate engineering agent).
- Implement exactly this spec with `tokens.css` + `site.css`; new classes only in `ad-tools.css`.
- Acceptance:
  1. Node test passes: strings equal the app spec; S ÷ (S − C) identity; hand-computed cases; amount parsing; URL append.
  2. No front matter; `{{campaign.id}}` appears literally in the served page (check again on the live site after merge).
  3. 400 px: no horizontal scroll. Keyboard path complete. Copy fallback works.
  4. No request leaves the page after load (only same-origin CSS, JS, fonts, images).
  5. Merge to `main` only after the user sees the preview and approves; security scan before push.
