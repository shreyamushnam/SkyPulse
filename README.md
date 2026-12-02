# Sky Pulse — Drone Photography & Aerial Experiences

> **"Capturing Stories Beyond Sight"**  
> Premium drone photography, cinematic videography, coordinated drone light shows, and dynamic LED aerial advertising.

🌐 **Live Website:** [https://goodness-simplicity-690879.framer.app/](https://goodness-simplicity-690879.framer.app/)  
📦 **Repository:** [https://github.com/weblazetech/skyPulse](https://github.com/weblazetech/skyPulse)

---

## Overview

Sky Pulse combines high-tech aerial precision with cinematic visual storytelling. This repository contains the complete production codebase, Framer React/TypeScript components, design tokens, stylesheets, canvas schemas, and media assets.

---

## Visual Identity & Brand System

### 1. Logo & Symbols
- **Primary Mark:** Two birds spreading their wings open to form an stylized **"S"** glyph, representing effortless air movement, coordination, and aerial perspectives (`assets/logo-mark.png`).
- **Wordmark:** Bold uppercase **"SKY PULSE"** with a subtle drone flight accent angled on the top-right corner of the letter **"E"** (`assets/logo-wordmark.png`).

### 2. 6-Tone Color System
| Tone | Hex Code | RGB | Role |
| :--- | :--- | :--- | :--- |
| **Denim** | `#14223D` | `rgb(20, 34, 61)` | Primary Dark Neutral (Typography, contrast surfaces, footers) |
| **Eggshell** | `#EDEEE8` | `rgb(237, 238, 232)` | Primary Light Neutral (Canvas background, card base) |
| **Cerulean** | `#3B4E9B` | `rgb(59, 78, 155)` | Core Brand Blue (Brand identity, key headers) |
| **Olympic Blue** | `#6299D1` | `rgb(98, 153, 209)` | Aerial Sky Blue (Secondary accents, icons) |
| **Powder Blue** | `#B4CFE4` | `rgb(180, 207, 228)` | Soft Atmosphere Tint (Badges, containers, subtle cards) |
| **Key Lime** | `#D0D774` | `rgb(208, 215, 116)` | High-Visibility Accent (Primary CTAs, checkmarks, badges) |

### 3. Typography
- **Headings & Display:** `Bricolage Grotesque` (SemiBold 600, Bold 700)
- **Body & Controls:** `Roboto` (Regular 400, Medium 500)

---

## Directory Structure

```
skyPulse/
├── assets/
│   ├── logo-mark.png         # Official two-bird 'S' logo glyph
│   ├── logo-wordmark.png     # Official 'SKY PULSE' lettermark with flight accent on 'E'
│   ├── hero-poster.jpg       # High-res aerial video fallback poster
│   └── hero-video.mp4        # Aerial looping drone video
├── brand-config.json         # Design tokens: 6 color codes, fonts, logos, and metadata
├── SkyPulseWebsite.tsx       # Primary Framer React/TypeScript component (Node: x5jR49XzD)
├── styles.css                # Standalone responsive CSS stylesheet with cubic-bezier easing
├── project.xml               # Full Framer canvas hierarchy, styles, and nodes
├── page_node.xml             # Root canvas page XML (augiA20Il) with Desktop, Tablet, Phone
├── mcp.js                    # Direct Framer MCP interface for pulling, pushing, and querying
├── package.json              # Project scripts and package configuration
├── .gitignore                # Git ignore patterns
└── .cursor/
    └── mcp.json              # MCP endpoint configuration
```

---

## Packages & Pricing Grid

1. **Standard Drone Shoot** — `₹10,000` (Minimum 3 hours; additional hours charged at ₹2,500–₹3,000/hr)
2. **Full Day Drone Rental** — `₹30,000` (Featured package: complete full-day professional drone coverage)
3. **Drone Show & LED Ads** — `Custom Quote` (Tailored aerial light shows and dynamic LED advertising)

---

## MCP Synchronization Commands

The repository includes a two-way sync CLI (`mcp.js`) connecting directly to Framer:

```bash
# Check live Framer deployment status
node mcp.js getProjectWebsiteUrl

# Inspect Framer canvas project tree
node mcp.js getProjectXml

# Pull latest code component from Framer
node mcp.js pull

# Push local TypeScript component changes to Framer
node mcp.js push
```

---

## License

MIT © [Weblaze](https://github.com/weblazetech)
