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
*   **Accent:** `#4a7c59` (Sage Green)
*   **Typography:** Headings: `stone-100` | Body: `stone-400`

### Warm Parchment (Light Mode)
*   **Primary Background:** Warm Cream / Parchment base.
*   **Surface Hierarchy:** Use subtle shifts from cream to off-white to define zones.
*   **Accent:** `#4a7c59` (Sage Green)
*   **Typography:** Headings: `stone-900` | Body: `stone-600`

### The "No-Line" Rule & Tonal Depth
**Standard 1px borders are prohibited for sectioning.** 
Boundaries must be defined through background color shifts. To create depth:
1.  **Layering:** Place a `surface-container-highest` card on a `surface-container-low` background. This creates a natural "lift" without visual noise.
2.  **Glassmorphism:** For floating modals or navigation overlays, use a semi-transparent `surface` color with a `backdrop-blur` of 12px–16px. 
3.  **Signature Gradients:** Primary CTAs should utilize a subtle linear gradient from `primary` (`#9dd3aa`) to `primary-container` (`#4a7c59`) at a 135° angle to provide "soul" and dimension.

---

## 3. Typography: The Editorial Pair
We use typography to signal the transition between "The Archive" (Research/Data) and "The Action" (Interface/Utility).

| Level | Token | Font Family | Style/Intent |
| :--- | :--- | :--- | :--- |
| **Display** | `display-lg/md` | **Literata** | Large, high-contrast serif for branding and hero statements. |
| **Headline** | `headline-lg/md` | **Literata** | Authoritative section titles. Feels like a prestige publication. |
| **Title** | `title-lg/md` | **Nunito Sans** | Semi-bold, rounded. Used for card titles and navigation. |
| **Body** | `body-md` | **Nunito Sans** | Highly legible, soft terminals to offset the sharp serif. |
| **Label** | `label-sm` | **Nunito Sans** | All-caps with 0.05rem letter spacing for metadata and tags. |

---

## 4. Elevation & Spatial Principles
Instead of traditional drop shadows, we use **Tonal Stacking**.

*   **The Layering Principle:** Depth is achieved by nesting surface tiers. A `surface-container-lowest` element sitting on a `surface-dim` background creates a recessed "well" effect, perfect for input fields or code blocks.
*   **Ambient Shadows:** If an element must "float" (e.g., a floating action button), use an extra-diffused shadow: `box-shadow: 0 20px 40px rgba(0,0,0,0.08)`. The shadow color should be a tinted version of the background, never pure black.
*   **Ghost Borders:** For accessibility on cards, use the `outline-variant` token (`#414942`) at **15% opacity**. This provides a "suggestion" of a boundary without closing off the layout.

---

## 5. Signature Components

### The Header (Global)
*   **Identity:** Literata Wordmark (Left-aligned).
*   **Utility:** Center-aligned "Ghost Search" (outline-variant at 20%).
*   **Actions:** Notifications, Settings, and Theme Toggle clustered right using `spacing-4`.

### Dynamic Waveform (Active Session)
*   **Visual:** A horizontal SVG Waveform. 
*   **State Logic:** 
    *   `Active/Speaking`: Sage Green (`#4a7c59`) with high-amplitude animation.
    *   `Listening/Idle`: Olive/Secondary-fixed-dim (`#b6ccb8`) with low-amplitude "pulse."
*   **Container:** Placed within a "Parchment-style" case brief card using `rounded-xl` and `surface-container-high`.

### Buttons & Interaction
*   **Primary:** `rounded-xl` (1.5rem), Sage Green fill, white `label-md` text.
*   **Secondary/Filter:** `rounded-xl`, `surface-container-highest` fill with a `Ghost Border`.
*   **Multi-select Dropdowns:** Use for Industry, Company, and Case Type. Transitions should be an elegant "Slide + Fade" from the bottom, mimicking a drawer.

### Cards & Lists
*   **Strict Rule:** No divider lines between list items. Use `spacing-3` (0.75rem) vertical padding and subtle background hovers (`surface-container-highest`) to separate content.
*   **Corner Radius:** Consistently use `xl` (1.5rem) for external containers and `md` (0.75rem) for internal nested elements.

---

## 6. Do’s and Don’ts

### Do
*   **Do** use asymmetrical margins (e.g., a wider right margin) to create an editorial feel.
*   **Do** lean into the "Warmth"—use the parchment tones to reduce eye strain compared to pure white.
*   **Do** overlap elements slightly (e.g., a status chip overlapping a card's top edge) to create a custom, "non-templated" look.

### Don’t
*   **Don’t** use 100% opaque borders to separate content zones.
*   **Don’t** use standard blue for links; use Sage Green or underlined Stone-100/900.
*   **Don’t** use sharp corners. Every interaction point must use the `rounded-xl` or `rounded-full` scale to maintain the "Rooted Warmth."