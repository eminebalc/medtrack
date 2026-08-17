---
version: alpha
name: medtrack-stripe-theme
description: An inspired interpretation of Stripe's design language, adapted to MedTrack's professional royal blue theme. It retains the existing Material Design 3 color palette but applies Stripe's layout, card, button, border, and typography styles. It uses Inter with letter-spacing reductions for display text, clean medium-radius cards, soft drop shadows, and thin hairlines.

colors:
  primary: "#00478d"
  primary-container: "#005eb8"
  secondary: "#566067"
  background: "#f7f9fb"
  surface: "#f7f9fb"
  surface-container: "#eceef0"
  surface-container-low: "#f2f4f6"
  surface-container-lowest: "#ffffff"
  outline-variant: "#c2c6d4"
  error: "#ba1a1a"
  on-surface: "#191c1e"
  on-surface-variant: "#424752"

typography:
  display-lg:
    fontFamily: "Inter, sans-serif"
    fontSize: 32px
    fontWeight: 500
    letterSpacing: -0.64px
  heading-lg:
    fontFamily: "Inter, sans-serif"
    fontSize: 22px
    fontWeight: 500
    letterSpacing: -0.22px
  body-md:
    fontFamily: "Inter, sans-serif"
    fontSize: 15px
    fontWeight: 400
  body-tabular:
    fontFamily: "Inter, monospace"
    fontSize: 14px
    fontFeature: tnum

rounded:
  xs: 4px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  pill: 9999px

spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: 8px 16px
    transition: "all 0.2s ease"
  card:
    backgroundColor: "{colors.surface-container-lowest}"
    rounded: "{rounded.lg}"
    border: "1px solid {colors.outline-variant}"
    boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.1)"
---

## Design Application Rules

1. **Active Links & Navigation:**
   Sidebar active items use a clean, rounded-xl shape with a soft blue background tint (`bg-[#00478d]/10`) and bold primary text, instead of harsh vertical borders.
   
2. **Buttons:**
   Main buttons use the primary theme color and have a fully rounded pill shape (`rounded-full`) with a subtle transform lift (`translate-y-[-1px]`) and soft blue shadows on hover.

3. **Cards & Sections:**
   Main content wrappers use subtle border lines and extremely soft shadows (`shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.08)]`) to keep the interface looking clean and light.

4. **Data Tables:**
   Headers use smaller, bold, tracking-spaced text. Cell numbers use tabular figures (`font-variant-numeric: tabular-nums`) to align digits perfectly.
