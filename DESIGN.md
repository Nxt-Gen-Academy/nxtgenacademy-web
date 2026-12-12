# NxtGen Academy — Product & Marketing Design System

## 1. Design Direction

### Core Concept
**Clean, high-contrast SaaS & EdTech marketing on a pure white canvas with Royal Blue (`#005BD2`) focus and deep-navy (`#000714`) product/hero contrast.**

The visual language combines:
- A crisp pure white main canvas (`oklch(1 0 0)`) paired with deep navy-black (`#000714` / `#020B22`) hero and showcase surfaces.
- Deep slate-navy display typography (`oklch(0.16 0.03 255)`).
- Muted cool-slate supporting text (`oklch(0.48 0.03 250)`).
- A focused Royal Blue primary accent (`#005BD2` / `oklch(0.50 0.20 258)`) with Electric Cyan (`#38BDF8`) highlights on dark surfaces.
- Restrained radial blue-cyan atmospheric blooms behind primary product visuals.
- Large, believable product-interface frames (NexAi Career Coach, Career Readiness Report, Transition Roadmap).
- Spacious marketing sections contrasted with compact, information-dense product previews.

### Design Principles
1. **Product before decoration.** Live platform previews (NexAi chat, readiness rings, skill-gap charts, roadmaps) carry the story.
2. **Use glow selectively.** Blue/cyan light guides attention behind focal product frames—never blanket every section.
3. **Strong contrast, restrained surfaces.** Use tonal surface steps (`--background`, `--muted`, `--card`) and fine borders (`--border`) to define layers.
4. **Large editorial headlines.** High-impact display typography paired with compact, readable body copy.
5. **Long-form storytelling.** Each section introduces one outcome, shows the interface, and explains the practical career benefit.
6. **High information density inside product previews.** Roadmaps, tables, and readiness metrics stay compact, while marketing sections remain spacious.

---

## 2. Color System (NxtGen Academy Palette)

### Light Mode (`:root` — Default Canvas)
| Token | Value | Usage |
|---|---|---|
| `--background` | `oklch(1 0 0)` (`#FFFFFF`) | Main page background |
| `--card` / `--surface` | `oklch(1 0 0)` | Cards and raised content areas |
| `--muted` / `--secondary` | `oklch(0.955 0.008 250)` | Subtle tinted panels and preview surfaces |
| `--foreground` | `oklch(0.16 0.03 255)` | Main headings and high-priority text |
| `--muted-foreground` | `oklch(0.48 0.03 250)` | Paragraphs and supporting copy |
| `--primary` | `oklch(0.50 0.20 258)` (`#005BD2`) | Royal Blue primary accent and CTAs |
| `--primary-foreground` | `oklch(0.99 0 0)` | Text on primary actions |
| `--electric` | `oklch(0.583 0.222 258.6)` | Illuminated blue focus and active highlights |
| `--accent` | `oklch(0.94 0.035 258.6)` | Soft blue tint for hover/active surfaces |
| `--accent-foreground` | `oklch(0.25 0.12 258.6)` | Text on soft blue surfaces |
| `--border` | `oklch(0.90 0.012 250)` | Dividers, card edges, input outlines |
| `--destructive` | `oklch(0.58 0.22 25)` | Errors and destructive actions |

### Dark Surfaces & `.dark` Mode
| Token | Value | Usage |
|---|---|---|
| `--background` | `oklch(0.14 0.025 255)` (`#000714` on Hero) | Dark hero/showcase & dark mode canvas |
| `--card` / `--surface` | `oklch(0.18 0.03 255)` | Dark cards and preview frames |
| `--foreground` | `oklch(0.985 0 0)` (`#FFFFFF`) | Headings and key values on dark |
| `--muted-foreground` | `oklch(0.72 0.025 250)` | Supporting copy on dark |
| `--primary` | `oklch(0.583 0.222 258.6)` | Electric Royal Blue primary action |
| `--cyan-highlight` | `#38BDF8` | Focal highlights on dark hero/project surfaces |
| `--border` | `oklch(1 0 0 / 12%)` | Subtle dark surface dividers |

### Color Usage Rules
- Keep light surfaces crisp white with cool slate-navy undertones, not warm gray.
- Keep dark surfaces (Hero, Projects, `.dark`) deep navy-black, not neutral charcoal.
- Reserve saturated Royal Blue (`#005BD2`) for CTAs, active states, progress indicators, and focal highlights—do not make every card blue.
- Check all text and controls for accessible WCAG contrast.

### Atmospheric Gradient (Hero / Focal Preview Only)
```css
.hero-glow {
  background:
    radial-gradient(
      ellipse at 50% 65%,
      rgba(0, 91, 210, 0.28) 0%,
      rgba(56, 189, 248, 0.12) 32%,
      transparent 70%
    );
}
```
Fade smoothly into the canvas; avoid hard-edged gradients, multiple stacked blur blobs, and saturated backgrounds behind long paragraphs.

---

## 3. Typography

### Typeface Roles (Loaded in `app/layout.tsx`)
| Role | Typeface | Weight |
|---|---|---:|
| Display / hero | `Plus Jakarta Sans` (`--font-heading`) | 500–700 |
| Section headings | `Plus Jakarta Sans` (`--font-heading`) | 500–600 |
| Body | `Plus Jakarta Sans` (`--font-sans`) | 400 |
| UI labels / eyebrows | `Outfit` (`--font-display`) / `JetBrains Mono` (`--font-mono`) | 500–600 |
| Data / metrics | `Plus Jakarta Sans` / `JetBrains Mono` (`tabular-nums`) | 400–500 |

### Type Scale
| Role | Desktop size | Line height | Notes |
|---|---:|---:|---|
| Hero display | 64–76px | 1.05–1.12 | Large, tight, high impact |
| Section heading | 44–56px | 1.10–1.18 | Strong editorial hierarchy |
| Subheading | 24–28px | 1.25–1.35 | Feature titles |
| Card heading | 18–20px | 1.25 | Compact and clear |
| Body large | 17–18px | 1.6 | Hero supporting copy |
| Body | 14–16px | 1.6–1.7 | Standard paragraphs |
| Label / metadata | 12–13px | 1.4 | Secondary information |

### Typography Rules
- Use `-0.02em` letter spacing on large display headings.
- Constrain paragraph widths (`max-w-xl` / `max-w-2xl`) for readable line lengths.
- Avoid bold weight on every line; prefer `font-medium` (`500`) on section headings.
- Scale headings fluidly on mobile (`clamp()` or responsive Tailwind steps).

---

## 4. Layout and Spacing

### Container
- Maximum content width: `1200–1280px` (`max-w-7xl mx-auto`).
- Consistent horizontal padding (`px-4 sm:px-6 lg:px-8`).
- Align product previews to the same content grid as section copy.

### 8px Spacing Scale
| Token | Value | Typical use |
|---|---:|---|
| `space-1` | 8px | Tight label/icon gaps |
| `space-2` | 16px | Control and text groups |
| `space-3` | 24px | Card content spacing |
| `space-4` | 32px | Feature columns |
| `space-5` | 48px | Section internals |
| `space-6` | 72px | Compact section separation |
| `space-7` | 108px | Major section separation |
| `space-8` | 140–160px | Hero and major top/bottom breathing room |

### Grid Behavior
- Centered 12-column grid on desktop (`grid-cols-1 lg:grid-cols-12`).
- Alternate feature layouts (text-left/visual-right and visual-left/text-right).
- Use 2-column layouts for feature explanations + product previews; 3-column grids for compact capability summaries.
- Stack columns in deliberate reading order on mobile.

---

## 5. Shape, Borders, and Depth

| Element | Radius guidance |
|---|---|
| Main product preview frame | 14–18px (`rounded-2xl`) |
| Feature cards | 12–16px (`rounded-xl` – `rounded-2xl`) |
| Inputs | 8–12px (`rounded-lg` – `rounded-xl`) |
| Buttons | Pill (`rounded-full` / `999px`) |
| Badges | Pill (`rounded-full`) |
| Small floating preview panels | 8–12px (`rounded-lg` – `rounded-xl`) |

### Borders & Depth
- Prefer thin, low-contrast borders (`border-border` on light, `rgba(255,255,255,0.08–0.12)` on dark).
- Use Royal Blue-tinted borders (`border-primary/35`) only for active or highlighted states.
- Avoid thick borders, nested outlines, and drop shadows on buttons.
- Use restrained shadows only for floating frames, dialogs, and sticky navigation.

---

## 6. Navigation, Hero & Storytelling Sections

- **Header:** Compact floating/sticky header (`max-w-7xl`), logo left, section links centered, low-emphasis `Login` / `Apply as Mentor`, pill `Button` primary CTA (`Apply`), and shadcn `Sheet` on mobile.
- **Hero:** Deep navy (`#000714`) canvas, concise eyebrow, high-contrast headline with `#38BDF8` accent, short supporting copy, pill `Button` CTA, and prominent product laptop preview with restrained radial blue glow.
- **Storytelling Sections (NxtGen Academy):**
  - *NexAi Showcase:* Interactive Rive mascot + AI Career Coach preview.
  - *Career Transition Planner:* Role/goal/experience selector paired with live roadmap & CTC growth bars.
  - *Programs & Projects:* Compact 3-column cohort cards and dark-canvas portfolio project previews.
  - *AI Skill Gap Curve:* Interactive milestone chart showing 2–4X career trajectory.
  - *Trust, Faculty, Journey & FAQ:* Clean Server Component sections using shadcn `Card` and `Accordion`.

---

## 7. Engineering & Component Rules (`Next.js + Tailwind v4 + shadcn/ui`)
- **One React component per file.** Never define multiple React components in the same file.
- **Server Components by default.** Push `"use client"` down to small interactive leaves (`Button` triggers, forms, charts, dialogs).
- **Use `shadcn/ui` primitives:** `Button` (`rounded-full`, no drop shadow), `Card`, `Dialog`, `Sheet`, `Accordion`, `Select`, `Input`, `Badge`, `Table`, `Avatar`.
- **Lucide icons:** Use `lucide-react` consistently (no emojis in buttons or UI labels).
- **Respect `prefers-reduced-motion`:** Keep transitions in the `160–280ms` range and disable non-essential motion when reduced motion is enabled.