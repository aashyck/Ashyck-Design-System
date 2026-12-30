# Brand System (`src/components/ds/Brand.tsx`)

Re-exported in `src/components/ds/index.ts`. Designed for Brand Kits, visual identity rules, logo usage governance, color/type specifications, and compliance approval workflows.

---

## 1. Overview & Status Types

- `BrandStatus = 'active' | 'draft' | 'needs-review' | 'archived'`
- `BrandProfile`: `{ id, name, tagline?, status, version, lastUpdated, author?, primaryColor?, accentColor?, fontDisplay?, fontBody?, summary? }`
- `BrandOverviewCard`: Top-level brand kit header card displaying status badge, version tag, last updated stamp, quick palette dots, and Edit/Inspect callback.
- `BrandIdentitySummary`, `BrandAssetSummary`, `BrandActivity`, `BrandVersion`, `BrandLastUpdated`: Modular identity summary cards and live audit trail strips.

---

## 2. SVG Logo Suite & Usage Rules

- **`LogoVariantId = 'primary' | 'mono-dark' | 'mono-light' | 'icon-only' | 'horizontal'`**
- **`LogoMarkSvg`**: Renders crisp SVG geometric brand mark across all 5 variants on demand.
- **`LogoVariantSelector`**: Interactive segmented/grid variant switcher.
- **`LogoPreview`**: Adapts backdrop contrast automatically (e.g., dark stage for `'mono-light'`, checkerboard/alabaster for `'mono-dark'`).
- **`LogoClearSpacePreview`**: Visualizes minimum exclusion perimeter grid (`x`-height spacing) around `LogoMarkSvg`.
- **`LogoMinimumSizePreview`**: Enforces legibility floor (`16px` icon / `88px` full lockup) with pixel ruler readouts.
- **`IncorrectLogoUsageExamples`** & **`LogoUsageRules`**: Explicit red-flagged visual anti-examples (stretched aspect ratio, unapproved drop shadow, low-contrast pastel on white, tilted lockup) + composed rule sheet.

---

## 3. Color & Typography Governance

- **`BrandColorRole = 'primary' | 'secondary' | 'accent' | 'neutral' | 'semantic'`**
- **`BrandColorSpec`**: `{ id, name, hex, rgb?, role, usage?, contrastRatio? }`
- **`BrandColorToken`** & **`BrandColorPalette`**: Swatch cards with click-to-copy hex/token code, WCAG contrast tag, and role badge.
- **`FontFamilyCard`**, **`FontWeightSelector`**, **`TypographyScale`**, **`LineHeightAndTrackingPreview`**: Interactive specimen cards demonstrating Outfit / secondary fonts across weights (`400`–`700`), sizes, line-heights, and letter-spacing.

---

## 4. Guidelines, Compliance & Approvals

- **`GuidelineCard`**, **`BrandDoDont`**, **`BrandRuleCard`**, **`BrandGuidelineSection`**: Structured side-by-side Do (`#BDE7C8`) vs Don't (`#FCE8E6`) brand compliance panels.
- **`BrandComplianceIndicator`** & **`BrandIssueCard`** & **`BrandConsistencyResult`**: Flags off-palette hexes, contrast failures, or unapproved font overrides with `Fix` / `Ignore` actions.
- **`ApprovalRequest`**: Human-in-the-loop sign-off workflow (`approve` / `request-changes`) tied to `Muse` top-level review notifications in `src/App.tsx`.
- **`BrandBeforeAfterPreview`** & **`BrandVersionHistory`**: Diff view comparing previous kit snapshots and chronological release notes.
