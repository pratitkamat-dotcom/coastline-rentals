---
name: "Coastline Rentals"
description: "Modern, light-themed automotive rental design system for Malvan's two-wheeler and four-wheeler fleet, built around deep coastal slate, ocean teal, warm amber accents, and isolated vehicle photography."
---

## Overview

Coastline Rentals is a vehicle rental platform based in Malvan, Maharashtra, offering two-wheelers (Scooters, Bikes) and four-wheelers (Electric Cars, SUVs, Normal Cars). The visual language is **Corporate / Modern** with a **light-first editorial sensibility**: crisp `#F5F6F2` off-white canvas, pure `#FFFFFF` cards, deep coastal slate `#173B45` primary actions, ocean teal `#247C78` secondary highlights, and warm amber `#E9A23B` accents.

The design communicates trust, convenience, and professionalism through generous whitespace, subtle `#E1E6E3` borders, restrained shadows, environmental coastal hero photography, and isolated vehicle studio imagery.

## Colors

The palette anchors on a clean `#F5F6F2` background with `#FFFFFF` card surfaces and `#202B30` ink. Primary actions use deep coastal slate `#173B45` with `#FFFFFF` ink, secondary emphasis uses `#247C78`, and warm amber `#E9A23B` highlights key badges and selected accents.

```yaml
colors:
  primary: "#173B45"
  on-primary: "#FFFFFF"
  primary-hover: "#1E4B57"
  primary-tint: "#E8F0F0"
  secondary: "#247C78"
  on-secondary: "#FFFFFF"
  tertiary: "#E9A23B"
  on-tertiary: "#202B30"
  surface: "#F5F6F2"
  on-surface: "#202B30"
  surface-card: "#FFFFFF"
  on-surface-card: "#202B30"
  surface-secondary: "#EEF1ED"
  on-surface-secondary: "#202B30"
  on-surface-muted: "#566369"
  border-subtle: "#E1E6E3"
  outline: "#E1E6E3"
  success: "#16A34A"
  on-success: "#272727"
  error: "#DC2626"
  on-error: "#FFFFFF"
```

## Typography

A clean two-family hierarchy balances architectural authority with UI legibility:
- **Manrope** (`headline`) drives display titles, section headings, and vehicle model names.
- **Inter** (`body` and `label`) handles body copy, specifications, form inputs, price tags, and action buttons.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 52px
    fontWeight: 700
    lineHeight: 58px
    letterSpacing: -1.0px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.6px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.7px
  headline-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.3px
  headline-sm:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.2px
  body-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.4px
```

## Layout & Spacing

Desktop uses a 12-column grid centered within a `1440px` max-width container (with `80px` horizontal outer padding on wide viewports, stepping down to `32px` on tablet and `20px` on `390px` mobile). Spacing follows a strict `8px` base unit (`4px` half-step for tight icon-label pairs).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-sm: 48px
  section-lg: 80px
  page-mobile: 20px
  page-desktop: 80px
```

## Elevation & Depth

Hierarchy relies on clean light surface stepping (`#F5F6F2` canvas → `#FFFFFF` cards → `#EEF1ED` nested input fields) paired with `1px` solid `#E1E6E3` borders and soft ambient shadows (`0 12px 28px rgba(23,59,69,0.08)` on floating search panels).

## Shapes

Corner radii are crisp, modern, and restrained: `6px` for inputs and buttons, `8px` for cards, `10px` for hero search panels, and `9999px` strictly for small status pills.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 10px
  full: 9999px
```

## Motion & Micro-interaction

Interactions are smooth and purposeful. Hover states on buttons and cards respond within `150ms` using `ease-out`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Trustworthy, clear, travel-focused, and locally rooted in Malvan and the Konkan coast.
- **Capitalisation:** Title Case for primary navigation, buttons, and vehicle model names; Sentence case for supporting descriptions.
- **Currency & Units:** Indian Rupees formatted with `₹` and `/day` suffix (e.g., `₹500/day`, `₹2,500/day`) using `tabular-nums`, clearly noted as illustrative sample listings.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Do's and Don'ts

- **Do** use `#F5F6F2` for page background, `#FFFFFF` for cards, `#173B45` for primary CTAs, `#247C78` for secondary highlights, `#E9A23B` for accents, and `#E1E6E3` for subtle `1px` borders.
- **Do** use isolated vehicle photography with complete wheels and mirrors on `#FFFFFF` card backgrounds, and scenic environmental automotive photography for the hero.
- **Don't** use dark-mode neon/orange-black styling, glassmorphism (`backdrop-blur`), or decorative gradients.
