# DESIGN.md — leoworks.kr locked design language

> Written 2026-12-01 (free ad tools). This file does not create a new identity.
> It records the language that is already locked for the site: `assets/tokens.css` (bizdsg tokens v0.2.2, copy) and
> `assets/site.css` (2026-10-15 refresh, guide = `~/apps/bizdsg/docs/guides/2026-10-15-leoworks-site-refresh.md`).
> Owner of the site = bizmkt. Do not edit `tokens.css` or `site.css` from a feature branch. New styles stay page-scoped.

## Design Read
Warm paper and ink. A small studio that shows real numbers and plain sentences. The bet: a calm page that does one job well
is more trusted by a store owner than a loud one.

## Register and system
- Register: brand site with small product-like tools. No component library. Plain HTML, `tokens.css` + `site.css`, no build step.
- Theme: `<html data-theme="light">` (the hub and home do the same).

## Palette (tokens only)
| Role | Token | Value | Contrast on canvas |
|---|---|---|---|
| Canvas | `--color-bg-canvas` (`--bg`) | #FCFBF8 | — |
| Raised band | `--color-bg-raised` (`--bg-2`) | #F5F3EE | — |
| Surface (cards, inputs) | `--color-bg-surface` (`--card`) | #FFFFFF | — |
| Ink (text, primary button, accent) | `--color-text-body` (`--ink`) | #1A1815 | 17.0:1 |
| Soft text | `--color-text-soft` (`--ink-2`) | #5A5349 | 7.3:1 |
| Muted text | `--color-text-muted` (`--muted`) | #736D64 | 4.9:1 |
| Hairline | `--color-line-hairline` (`--line`) | #E8E4DB | decorative |
| Highlight (dot, markers; never text) | `--color-accent-highlight` (`--gold`) | #E8C87E | decorative; 10.1:1 under ink text |
| Inverse panel | `--color-bg-inverse` | #1A1815 | white text 17.6:1 |
| Danger text / tint | `--color-status-dangerText` / `dangerTint` | #B23A31 / #F6E3DF | 5.6:1 on canvas |
| Warning text / tint | `--color-status-warningText` / `warningTint` | #8A5A0C / #F8ECDB | 5.4:1 on canvas |

One accent: ink. Gold is a marker only (the eyebrow dot, a 3 px rule, a highlighted token background under ink text).

## Type
- One family: Pretendard (500/600/700/800, subset in `assets/fonts/`), fallback system sans. Numbers and code lines:
  `ui-monospace, SFMono-Regular, Menlo, monospace`. English only on tool pages (no new Korean glyphs; the subset is not rebuilt).
- Scale in use: 14 (labels, notes) · 16 (body) · 18–20 (lead) · 28–32 (h2) · 36–56 clamp (h1, weight 800, tracking −0.02em).
- Figures in results use `font-variant-numeric: tabular-nums`.

## Scales
- Spacing: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64. Gutter 16 (24 from 768 px). Section padding 48 (64 from 768 px).
- Radius: 8 (small controls) · 12 (inputs, notes) · 16 (cards) · 999 (buttons, badges).
- Shadow: `--shadow-card` only. Borders: 1 px hairline.
- Motion: 150 ms colour and border transitions only. `prefers-reduced-motion` removes them.

## Signature
- The gold dot before an uppercase eyebrow, ink buttons as pills, white cards on warm paper.
- Tools add one element in the same language: **the ink result panel**. One dark panel per page holds the answer in large
  tabular figures. Everything else on the page stays light.

## Voice
Short sentences. Say what goes in and what comes out. No invented figures, no company names, no competitor names.
A measured fact is stated with how it was measured. No exclamation marks.

## Rules for every page
- Touch targets at least 44 px. `:focus-visible` = 2 px ink outline, offset 3 px (from `site.css`).
- Works at 400 px width with no horizontal page scroll.
- Header = `header.nav` with the lion brand. Footer = `footer` with business line (do not change the business details).
