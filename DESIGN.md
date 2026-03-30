# Design System Specification: Rooted Precision

## 1. Creative North Star: "The Modern Archivist"
This design system rejects the sterile, "Saas-blue" aesthetic in favor of a **High-End Editorial** experience. We operate at the intersection of **Rooted Warmth** and **High-Stakes Precision**.

The "Modern Archivist" philosophy treats digital data with the tactile reverence of a physical law library or a heritage gallery. We achieve this through:
*   **Intentional Asymmetry:** Breaking the standard 12-column rigidity to allow for "Editorial Bleed"—where images or key stats overlap container boundaries.
*   **Atmospheric Depth:** Moving away from flat UI by using tonal layering and "frosted" glass effects that suggest a physical stack of parchment.
*   **Sophisticated Contrast:** Pairing the authoritative weight of a classical serif with the approachable clarity of a modern rounded sans-serif.

---

## 2. Color Architecture
Our palette is divided into two distinct environmental modes. Both rely on "Sage" as the anchor for action and vitality.

### Obsidian Terra (Dark Mode)
*   **Primary Background:** `#151312` (Stone-950/Black)
*   **Surface Hierarchy:**
    *   `surface-container-low`: `#1d1b1a` (Section backgrounds)
    *   `surface-container-high`: `#2c2928` (Card elements)
    *   `surface-container-highest`: `#3a3736` (Elevated elements)
*   **Accent:** `#4a7c59` (Sage Green)
*   **Accent Light:** `#9dd3aa` (Mint — gradient endpoints, charts)
*   **Typography:** Headings: `#e8e4dc` (stone-100) | Body: `#8a857e` (stone-400)

### Warm Parchment (Light Mode)
*   **Primary Background:** `#faf6f0` (Warm Cream)
*   **Surface Hierarchy:**
    *   `surface-container-low`: `#f5f1ea` (Section backgrounds)
    *   `surface-container-high`: `#eae6de` (Card elements)
    *   `surface-container-highest`: `#e4e0d8` (Elevated elements)
*   **Accent:** `#4a7c59` (Sage Green)
*   **Typography:** Headings: `#2e3230` (stone-900) | Body: `#74796e` (stone-500)

### The "No-Line" Rule & Tonal Depth
**Standard 1px borders are prohibited for sectioning.**
Boundaries must be defined through background color shifts. To create depth:
1.  **Layering:** Place a `surface-container-highest` card on a `surface-container-low` background. This creates a natural "lift" without visual noise.
2.  **Glassmorphism:** For floating modals or navigation overlays, use a semi-transparent `background` at 80% opacity with a `backdrop-blur` of 14px.
3.  **Signature Gradients:** Primary CTAs should utilize a subtle linear gradient from `#9dd3aa` to `#4a7c59` at a 135° angle to provide "soul" and dimension.

---

## 3. Typography: The Editorial Pair
We use typography to signal the transition between "The Archive" (Research/Data) and "The Action" (Interface/Utility).

| Level | Token | Font Family | Style/Intent |
| :--- | :--- | :--- | :--- |
| **Display** | `display-lg/md` | **Newsreader** | Large, high-contrast serif for branding and hero statements. |
| **Headline** | `headline-lg/md` | **Newsreader** | Authoritative section titles. Feels like a prestige publication. |
| **Title** | `title-lg/md` | **Plus Jakarta Sans** | Semi-bold, rounded. Used for card titles and navigation. |
| **Body** | `body-md` | **Plus Jakarta Sans** | Highly legible, clean letterforms for extended reading. |
| **Label** | `label-sm` | **Plus Jakarta Sans** | All-caps with 0.05rem letter spacing for metadata and tags. |

---

## 4. Elevation & Spatial Principles
Instead of traditional drop shadows, we use **Tonal Stacking**.

*   **The Layering Principle:** Depth is achieved by nesting surface tiers. A `surface-container-lowest` element sitting on a `surface-dim` background creates a recessed "well" effect, perfect for input fields or code blocks.
*   **Ambient Shadows:** If an element must "float" (e.g., a floating action button), use an extra-diffused shadow: `box-shadow: 0 20px 40px rgba(21, 19, 18, 0.08)`. The shadow color should be tinted with the background tone, never pure black.
*   **Ghost Borders:** For accessibility on cards, use the `outline-variant` token (`#414942`) at **15% opacity**. This provides a "suggestion" of a boundary without closing off the layout.

---

## 5. Spacing Scale

| Token | Value | Usage |
| :--- | :--- | :--- |
| `spacing-1` | `0.25rem` (4px) | Micro-spacing: icon-to-label gaps |
| `spacing-2` | `0.5rem` (8px) | Internal component padding |
| `spacing-3` | `0.75rem` (12px) | List item vertical padding |
| `spacing-4` | `1rem` (16px) | Default gap between elements |
| `spacing-6` | `1.5rem` (24px) | Card internal padding |
| `spacing-8` | `2rem` (32px) | Section separation |
| `spacing-12` | `3rem` (48px) | Major section breaks |
| `spacing-16` | `4rem` (64px) | Page-level breathing room |

---

## 6. Animation & Transitions

| Token | Value | Usage |
| :--- | :--- | :--- |
| `duration-fast` | `120ms` | Hover states, focus rings |
| `duration-normal` | `200ms` | Button presses, toggles |
| `duration-slow` | `350ms` | Modals, panels, page transitions |
| `duration-glacial` | `600ms` | Waveform state changes, synthesis progress |
| `easing-default` | `cubic-bezier(0.4, 0, 0.2, 1)` | All standard transitions |
| `easing-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Playful micro-interactions |

**Focus Ring:** `2px` solid `#4a7c59` with `2px` offset. In dark mode, add `box-shadow: 0 0 0 4px rgba(74, 124, 89, 0.2)` for visibility.

---

## 7. Signature Components

### The Header (Global)
*   **Identity:** Newsreader Wordmark (Left-aligned).
*   **Utility:** Center-aligned "Ghost Search" (outline-variant at 20%).
*   **Actions:** Notifications, Settings, Theme Toggle, and Avatar clustered right using `spacing-4`.

### Dynamic Waveform (Active Session)
*   **Visual:** A horizontal SVG Waveform.
*   **State Logic:**
    *   `Active/Speaking`: Sage Green (`#4a7c59`) with high-amplitude animation, `duration-glacial` easing.
    *   `Listening/Idle`: Mint (`#9dd3aa`) at 40% opacity with low-amplitude "pulse."
    *   `Processing`: Alternating bars fading between `#4a7c59` and `#9dd3aa`.
*   **Container:** Placed within a "Parchment-style" case brief card using `rounded-xl` and `surface-container-high`.

### Badges & Chips
*   **Company Badge:** `surface-container-highest` fill, `label-sm` text, `rounded-md`. Company color accent on left border (2px).
*   **Difficulty Chip:**
    *   Beginner: `#9dd3aa` bg at 15%, `#4a7c59` text
    *   Intermediate: `#c4a66a` bg at 15%, `#705c30` text
    *   Advanced: `#c0392b` bg at 15%, `#c0392b` text
*   **Status Chip:** `rounded-full`, small dot indicator + label-sm text.

### Progress Indicators
*   **Bar:** `surface-container-high` track, sage green fill with `gradient-primary` on completion.
*   **Pipeline (Synthesis):** Vertical stepper with 3 states:
    *   Completed: Sage green filled circle + green line
    *   Active: Pulsing sage ring + animated line
    *   Pending: Ghost border circle + muted line

### Buttons & Interaction
*   **Primary:** `rounded-xl` (1.5rem), `gradient-primary` fill, white `label-md` text.
*   **Secondary/Filter:** `rounded-xl`, `surface-container-highest` fill with a `Ghost Border`.
*   **Ghost:** No fill or border. Sage green text. Underline on hover.
*   **Multi-select Dropdowns:** Use for Industry, Company, and Case Type. Transitions should be an elegant "Slide + Fade" from the bottom, mimicking a drawer.

### Cards & Lists
*   **Strict Rule:** No divider lines between list items. Use `spacing-3` (0.75rem) vertical padding and subtle background hovers (`surface-container-highest`) to separate content.
*   **Corner Radius:** Consistently use `xl` (1.5rem) for external containers and `md` (0.75rem) for internal nested elements.

### Toasts & Notifications
*   **Success:** `surface-container-high` bg, sage green left accent (3px), `body-md` text.
*   **Error:** `surface-container-high` bg, destructive red left accent (3px).
*   **Info:** `surface-container-high` bg, `muted-foreground` left accent (3px).
*   **Style:** `rounded-xl`, `shadow-ambient`, glassmorphism backdrop.

---

## 8. Do's and Don'ts

### Do
*   **Do** use asymmetrical margins (e.g., a wider right margin) to create an editorial feel.
*   **Do** lean into the "Warmth"—use the parchment tones to reduce eye strain compared to pure white.
*   **Do** overlap elements slightly (e.g., a status chip overlapping a card's top edge) to create a custom, "non-templated" look.
*   **Do** use `transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)]` for all interactive elements.

### Don't
*   **Don't** use 100% opaque borders to separate content zones.
*   **Don't** use standard blue for links; use Sage Green or underlined body text.
*   **Don't** use sharp corners. Every interaction point must use the `rounded-xl` or `rounded-full` scale to maintain the "Rooted Warmth."
*   **Don't** use pure black shadows. Always tint with the background color.
