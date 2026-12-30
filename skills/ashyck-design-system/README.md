# Ashyck Design System — AI Agent Skill (`v1.0.0`)

An installable, source-verified **AI Agent Skill** for **Ashyck Design System** (**Studio Pastel** / **Muse Space**).

Every token, squircle radius, component signature, CSS utility class, Muse workspace contract, and real-vs-demo boundary documented in this package was audited directly from the live repository source code (`src/index.css`, `src/components/ds/*`, `src/components/muse/*`, `src/data/*`, `src/utils/*`, and `server.ts`).

---

## Package Structure

```text
ashyck-design-system/
├── SKILL.md                  # Primary agent instructions & quick-reference index
├── README.md                 # Package overview, installation & scope guide
├── manifest.json             # Machine-readable package metadata & coverage summary
├── assets/
│   └── tokens.json           # Extracted CSS custom properties, swatches & squircle radii
├── references/               # 18 deep-dive technical specifications
│   ├── design-foundation.md
│   ├── design-tokens.md
│   ├── typography-and-color.md
│   ├── component-catalog.md
│   ├── component-usage.md
│   ├── layout-and-navigation.md
│   ├── responsive-system.md
│   ├── interaction-patterns.md
│   ├── animation-and-gradients.md
│   ├── media-components.md
│   ├── photo-editing-components.md
│   ├── creative-library-components.md
│   ├── brand-system.md
│   ├── timeline-components.md
│   ├── accessibility.md
│   ├── theme-system.md
│   ├── muse-integration.md
│   └── anti-patterns.md
└── examples/                 # 6 TypeScript-verified implementation examples
    ├── basic-component-usage.md
    ├── page-composition.md
    ├── responsive-layout.md
    ├── media-workspace.md
    ├── creative-workspace.md
    └── timeline-workspace.md
```

---

## How to Use This Skill with AI Coding Agents

1. **Repository-Local Usage:** Keep `skills/ashyck-design-system/` inside your repository so agents can load `SKILL.md` on demand and inspect linked `./references/*` and `./examples/*` files.
2. **Portable Skill Installation:** Unzip `ashyck-design-system-skill-v1.0.0.zip` into your agent platform's skills directory (for example `.claude/skills/`, `.codex/skills/`, or custom system skill registries that read `SKILL.md` YAML frontmatter).
3. **Rule of Thumb for Agents:**
   - Start with `SKILL.md` to establish design philosophy, token rules, and module boundaries.
   - Read only the specific `references/*.md` files needed for the active task (`media-components.md`, `timeline-components.md`, `photo-editing-components.md`, etc.).
   - Check `references/component-catalog.md` for exact export names and distinguish `src/components/ds/index.ts` re-exports from direct imports (`ResponsiveGuide`, `Phase*Showcase`, `muse/*`).

---

## Scope & Source Truthfulness

- **Single Source of Truth:** Based on `https://github.com/aashyck/Ashyck-Design-System` (`React 19`, `Vite 8`, `Tailwind CSS v4`, `TypeScript`, `@solar-icons/react`, `Express`).
- **Distinguishes Real vs UI-Only Features:** Explicitly flags what persists in `localStorage` + IndexedDB or hits `/api/media-inspect` vs what runs simulated frontend previews (`Download Queue` progress timers, `MuseAiSheet` mock replies, `AIPhotoEditingPanel` simulated recipes, WebM visual-only export).
- **Zero Secrets:** Contains no `.env` files, private API keys, `node_modules`, or build caches.

---

## License

Matches the repository SPDX header (`Apache-2.0`).
