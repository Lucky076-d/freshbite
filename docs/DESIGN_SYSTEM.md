# FreshBite Design System (Used from Phase 1)

This document captures the UI design tokens and guidelines defined in `docs/FreshBite_Phase0_Architecture.md`. No frontend pages are built in Phase 0.

## Color Tokens

| Token | Value | Usage |
|---|---|---|
| `primary` | `#F97316` | Primary brand accent & actions |
| `charcoal` | `#1F2937` | Headings, dark surfaces, text on orange buttons |
| `cream` | `#FFF7ED` | Page background |
| `success` | `#16A34A` | Success states & positive indicators |
| `white` | `#FFFFFF` | Card backgrounds |
| `border` | `#E5E7EB` | Dividers and card borders |
| `text` | `#374151` | Primary body copy |
| `muted` | `#6B7280` | Secondary/helper copy |

## Typography
- **Headings:** Poppins
- **Body:** Inter

## Spacing & Radius
- **Spacing scale:** `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`
- **Border radius:** `8px` for controls (buttons, inputs), `12px` for cards

## Responsive Breakpoints
- **Mobile:** below `768px`
- **Tablet:** `768px` – `1023px`
- **Desktop:** `1024px` and up

## Core Components
- Navbar, sidebar, buttons, form fields, restaurant card, food card, status badge, table, modal, toast, empty state.

## Accessibility & Visual Guidelines
- **Contrast:** White text on `#F97316` (orange) or `#16A34A` (green) is hard to read at small sizes. Use charcoal (`#1F2937`) text on orange buttons; use white on green only for large bold text.
- Use licensed food images, one consistent icon set, and avoid emoji clutter.
- Leave space in the UI architecture for Leaflet + OpenStreetMap integration in Phase 6.
