# Design System: Night Operations & The Orchestrator

## 1. Overview & Creative North Star
The Creative North Star for this system is **"The Mission Control Center."**

Moving away from the generic "Dark Mode" aesthetic, this system adopts a high-end, editorial approach to "Night Operations." It is designed to feel like a high-precision cockpit—authoritative, immersive, and technically superior. We break the standard "box-on-box" template through **Intentional Asymmetry** and **Tonal Depth**. Instead of rigid grids, we use breathing room and overlapping layers to create a sense of focused energy. The goal is to move the user’s eye through complex data with the ease of a seasoned commander overseeing a global operation.

---

## 2. Colors & Atmospheric Depth
The palette is built on deep oceanic blacks and tactical blues, punctuated by high-frequency accents that signify action and urgency.

### Surface Hierarchy & The "No-Line" Rule
**Crucial Instruction:** Prohibit 1px solid borders for sectioning. Structural boundaries must be defined solely through background color shifts or tonal transitions.
- **Surface (Base):** `#060e20` — The deep space background.
- **Nesting Tiers:** Use `surface_container_low` (`#091328`) for secondary areas and `surface_container` (`#0f1930`) for primary content blocks. To create "nested" depth, an inner card might use `surface_container_high` (`#141f38`) to naturally lift off the page without a stroke.
- **The Glass & Gradient Rule:** For floating modals or high-priority overlays, use `surface_variant` (`#192540`) with a `backdrop-filter: blur(12px)`.
- **Signature Textures:** Apply a subtle linear gradient (from `primary` to `primary_container`) on main CTAs to give them a "lit-from-within" tactical glow.

### Tactical Accents
- **Primary (Action):** `primary` (`#85adff`) — Used for the core intent.
- **Success (Stabilized):** `secondary` (`#69f6b8`) — High-vibrancy green for positive momentum.
- **Risk (Critical):** `tertiary` (`#ff6f7e`) — A sophisticated "Warning Red" that feels editorial rather than alarming.

---

## 3. Typography: Editorial Authority
Our typography is a dialogue between technical precision (`Space Grotesk`) and human readability (`Inter` and `Manrope`).

- **Display & Headlines (Space Grotesk):** These are your "Status Announcements." Use `display-lg` (3.5rem) with tighter letter-spacing for a bold, commanding presence. Headlines should feel like mission titles—architectural and firm.
- **Titles & Body (Inter):** The workhorse of the system. `title-md` (1.125rem) provides clear section labeling, while `body-md` (0.875rem) ensures high-density data remains legible.
- **Labels (Manrope):** Used for tactical metadata. `label-sm` (0.6875rem) should be used for timestamps, status tags, and micro-copy, often in `on_surface_variant` (`#a3aac4`) to recede visually.

**Hierarchy Note:** Always maintain a high contrast ratio. Light text on dark backgrounds requires slightly more tracking (letter-spacing) than dark-on-light to prevent "haloing."

---

## 4. Elevation & Depth
In "Night Operations," depth is atmospheric, not structural.

- **The Layering Principle:** Replace shadows with tonal stacking.
* *Level 0:* `surface`
* *Level 1:* `surface_container_low` (Sidebar/Background cards)
* *Level 2:* `surface_container_highest` (Active state/Selected cards)
- **Ambient Glows:** If a floating element (like a Tooltip) requires separation, use an **Ambient Shadow**: a highly diffused (32px blur), low-opacity (8%) shadow tinted with `surface_tint`.
- **The "Ghost Border" Fallback:** If a border is required for accessibility, use `outline_variant` (`#40485d`) at **15% opacity**. Never use 100% opaque borders; they shatter the "Mission Control" immersion.

---

## 5. Components & Interface Primitives

### Buttons: Tactical Triggers
- **Primary:** High-contrast `primary` background with `on_primary` text. Use a subtle `4px` corner radius (`md`) for a precision-tool feel.
- **Secondary:** Transparent background with a "Ghost Border" and `primary` text.
- **Tertiary:** Text-only, using `primary_fixed` to ensure visibility against deep backgrounds.

### Data Chips & Status
- **Success Chips:** `secondary_container` background with `on_secondary` text.
- **Risk Chips:** `error_container` background with `on_error_container` text.
- *Styling:* All chips use the `full` roundedness scale for a pill-shaped, modern look.

### Input Fields & Controls
- **Text Inputs:** Use `surface_container_lowest` for the field well. The active state is signaled by a 1px "Ghost Border" of `primary` and a subtle glow.
- **Checkboxes/Radios:** Use `secondary` for the "on" state to provide a vibrant "System Ready" indicator.

### Cards & Lists: The No-Divider Rule
Forbid the use of 1px horizontal dividers. To separate list items:
1. **Vertical Space:** Use `spacing-4` (0.9rem) or `spacing-5` (1.1rem) to let content breathe.
2. **Subtle Alternation:** Use a slight shift from `surface_container` to `surface_container_high` for alternating rows if density is a requirement.

---

## 6. Do’s and Don'ts

### Do:
- **Use Asymmetry:** Place a large `display-md` headline off-center to create a modern, editorial rhythm.
- **Embrace the Dark:** Allow large areas of `#060e20` to exist. Negative space is a luxury in high-end design.
- **Leverage Opacity:** Use 60-80% opacity on `on_surface` text for secondary information to create a natural hierarchy.

### Don’t:
- **Don't use pure white (#FFF):** Use `on_background` (`#dee5ff`) for text; it reduces eye strain and fits the "Night Ops" aesthetic.
- **Don't use standard Drop Shadows:** They feel "dated" and "web 2.0." Use tonal shifts and backdrop blurs instead.
- **Don't crowd the UI:** High-end systems feel premium because they aren't afraid to "waste" space for the sake of clarity and focus.