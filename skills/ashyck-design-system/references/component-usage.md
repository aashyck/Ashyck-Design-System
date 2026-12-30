# Core Component Usage (`Button`, `Inputs`, `DataDisplay`, `Overlays`, `DocCard`)

This guide covers exact props, variants, and composition patterns for the foundational `src/components/ds/` modules.

---

## 1. Actions & Hotkeys (`src/components/ds/Button.tsx`)

### `Button`
Extends native `React.ButtonHTMLAttributes<HTMLButtonElement>`.
- **`variant: ButtonVariant`**:
  - `'pastel'` (default): `#EDF485` Yellow fill (`#E3EC6B` hover), `#141410` dark ink, `.btn-tactile-pastel`. Use for primary CTAs (`Confirm Queue`, `Export`, `Run Demo Analysis`).
  - `'pink'`: `#F9B4ED` / `dark:#F7C6EE` fill, `#160C15` ink, `.btn-tactile-pink`. Use for active selection toggles or secondary brand CTAs.
  - `'dark'`: High-contrast ink button (`#141416` on Light / `#F5F5F7` on Dark), `.btn-tactile-dark`.
  - `'soft'`: Surface neutral (`#F2F2EF` on Light / `#1E1E25` on Dark), `.btn-tactile-soft`.
  - `'recessed'`: Uses `.btn-recessed` sunken hairline well (`#F3F3EF` / `#0B0B0F`).
  - `'ghost'`: Transparent background with subtle hover tint.
  - `'danger'`: `#FCE8E6` (`dark:#3A1E20`) with `#9A2C26` (`dark:#F8B4AE`) ink.
- **`size: ButtonSize`**: `'sm'` (`h-8` / `min-h-[38px] sm:min-h-0` sq-btn-sm), `'md'` (`h-9` / `min-h-[42px] sm:min-h-0` sq-btn), `'lg'` (`h-11` sq-btn).
- **`leftIcon`**, **`rightIcon`**, **`loading`**, **`fullWidth`**, **`active`**: All supported (`aria-busy={loading}`).

### `IconButton`
Requires `aria-label` (via `ButtonHTMLAttributes` semantics). Supports `variant` (default `'soft'`) and `size` (`'sm'` `32px`, `'md'` `36px`, `'lg'` `42px` — automatically scales to `min-h-[42px] min-w-[42px] sm:...` on narrow viewports).

### `ButtonGroup` & `Kbd`
- `ButtonGroup`: Horizontal/vertical joined group with `attached` mode (`children` styled inside `.sq-btn` track).
- `Kbd`: Renders monospace shortcut keycaps inside `sq-mini` chips via `keys: string[]` (e.g., `<Kbd keys={['⌘', 'K']} />`).

---

## 2. Form Inputs (`src/components/ds/Inputs.tsx`)

All form inputs share `ControlSize = 'sm' | 'md' | 'lg'`, `.input-recessed` hairline recessed wells, `.sq-control` corners, Light/Dark contrast, and `text-[16px] sm:text-[13px]` mobile zoom prevention.

| Component | Key Props | Behavioral Notes |
|---|---|---|
| `Input` | `label`, `hint`, `error`, `controlSize`, `leftSlot`, `rightSlot` | Uses `useId()` to bind `<label htmlFor>` automatically |
| `Textarea` | `label`, `hint`, `error`, `rows` | Same recessed well and focus ring `#F7C6EE` |
| `SearchInput` | `value`, `onChange`, `placeholder`, `controlSize`, `ariaLabel`, `onClear` | Built-in magnifier icon + one-tap Clear (`✕`) button when `value` is non-empty |
| `Select` | `value`, `onChange`, `options: SelectOption[]`, `label`, `placeholder`, `controlSize` | Accessible custom listbox (`role="listbox"`) or button trigger styled identically in Light & Dark (never native white `<select>` popup glitches) |
| `Combobox` | `value`, `onChange`, `options`, `placeholder`, `emptyText` | Filterable searchable dropdown with keyboard highlight & Enter select |
| `Checkbox` | `checked`, `onChange`, `label`, `description`, `indeterminate`, `disabled` | Custom animated `#F7C6EE`/`#EDF485` check square |
| `RadioGroup` / `Radio` | `name`, `value`, `onChange`, `options: RadioOption[]`, `direction?: 'row' \| 'col'` | Accessible `role="radiogroup"` |
| `Switch` | `checked`, `onChange`, `label`, `size?: 'sm' \| 'md'`, `disabled` | `role="switch"` + `aria-checked`, pink active track |
| `Slider` / `RangeSlider` | `value`, `onChange`, `min`, `max`, `step`, `label`, `valueSuffix`, `showValue` | Tabular readout + pink/yellow progress track |
| `NumberInput` | `value`, `onChange`, `min`, `max`, `step`, `unit`, `label` | Decrement/increment `-`/`+` steppers beside numeric input |
| `ColorPicker` | `value`, `onChange`, `swatches?`, `label` | Hex input + Studio Pastel swatch strip + native color picker bridge |
| `DatePicker` | `value`, `onChange`, `label`, `min`, `max` | Styled Light/Dark date trigger and calendar grid |

---

## 3. Data Display (`src/components/ds/DataDisplay.tsx`) & `DocCard`

- **`Card`**: Props `title?`, `description?`, `action?`, `padding?: 'sm' | 'md' | 'lg'`, `interactive?: boolean`, `onClick?`, `className?`. Uses `.card-lift-subtle` when `interactive`.
- **`Badge`**: Props `tone?: BadgeTone` (`'neutral' | 'yellow' | 'pink' | 'mint' | 'blue' | 'peach' | 'danger' | 'dark'`). Uses `.sq-chip` and high-contrast ink.
- **`Avatar`**: Circular (`.sq-round`) initials fallback or image with optional status dot.
- **`Table<T extends { id: string }>`**: Sortable column headers (`sortKey`, `sortable`), responsive horizontal scroll wrapper, row selection/click handler (`onRowClick`).
- **`Tooltip` & `Popover`**: Focus/hover tooltip (`side?: 'top' | 'bottom'`) and click-triggered `Popover` that dismisses on Escape or outside click.
- **`Accordion`**: Collapsible item list (`AccordionItem[]`) with smooth height/chevron state.
- **`ProgressBar` & `ProgressRing`**: Props `value` (0–100), `tone` (`'pink' | 'yellow' | 'mint' | 'dark'`), `label`, `showValue`.
- **`Skeleton`**, **`EmptyState`**, **`ErrorState`**: Structural loading shimmers and actionable recovery cards.
- **`DocCard`**: Props `title`, `description`, `code`, `docs: DocMeta` (`variants?`, `sizes?`, `props?`, `usage`, `a11y`), `stageClassName?`, `onToast: (msg: string) => void`. Renders live interactive stage + toggleable Code snippet with copy button + API documentation grid.

---

## 4. Overlays (`src/components/ds/Overlays.tsx`)

- **`Modal`**: `open`, `onClose`, `title`, `description?`, `size?: 'sm' | 'md' | 'lg'`, `footer?`. Renders `role="dialog" aria-modal="true"`, Escape-to-close, backdrop click close, and anchors to bottom as a touch bottom sheet below `sm` (`items-end sm:items-center`).
- **`Drawer` & `Sheet`**: Side slide-over panels (`Drawer` accepts `side?: 'left' | 'right'`) and bottom slide-up mobile sheet (`Sheet`), with header and scrollable body.
- **`DropdownMenu` & `ContextMenu`**: Menu lists accepting `MenuAction[]` (`id`, `label`, `icon?`, `shortcut?`, `danger?`, `disabled?`, `dividerBefore?`, `onSelect`). Supports keyboard arrow navigation & viewport boundary clamping.
- **`CommandPalette`**: Spotlight modal (`open`, `onClose`, `commands: CommandItem[]`, `recentIds?`, `contextLabel?`, `onRecordRecent?`) with instant fuzzy filtering, group sections, and shortcut hints.
- **`ConfirmDialog` & `AlertDialog`**: Pre-composed confirmation/alert dialogs supporting `destructive` confirmation button tone.
- **`Toast`**: Floating notification bar with `tone?: 'success' | 'info' | 'warning' | 'error'`, `onUndo`, and `onDismiss`.
- **`NotificationCenter`**: Anchor popover showing `NotificationItem[]`, unread dot badge, per-item action button, Mark All Read, and Clear.
