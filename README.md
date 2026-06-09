# 🌿 Micro-Climate Negotiator

> An AI-powered environmental intelligence platform that monitors indoor conditions, understands comfort preferences, and autonomously optimizes comfort while reducing energy usage.

![Platform](https://img.shields.io/badge/Platform-Web-blue?style=flat-square)
![Design](https://img.shields.io/badge/Design-Apple%20%C3%97%20iOS%2027-black?style=flat-square)
![Status](https://img.shields.io/badge/Status-Live-brightgreen?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-purple?style=flat-square)

---

## ✨ Overview

Micro-Climate Negotiator is a premium frontend web application built with a **glassmorphism design system** inspired by Apple × iOS 27 × Linear. It features live sensor simulations, an AI assistant, real-time analytics, and full dashboard controls — all in a single zero-dependency HTML/CSS/JS bundle.

The interface communicates **intelligence, trust, calmness, and precision** — feeling like something Apple would build if they made an AI-powered environmental intelligence platform.

---

## 🖥️ Live Demo

Open `index.html` directly in your browser — no build step, no server required.

Or deploy instantly via **GitHub Pages**:
1. Go to **Settings → Pages**
2. Set **Branch: main** → **/ (root)**
3. Save — live at `https://octane786astra-beep.github.io/AI-climate-negotiator`

---

## 📸 Screenshots

| Landing Page | Dashboard Overview |
|---|---|
| Hero with floating animated cards | Live metrics with glassmorphism cards |

---

## 🗂️ Project Structure

```
AI-climate-negotiator/
├── index.html          # Full SPA — landing page + 5-tab dashboard
├── style.css           # Complete design system (glassmorphism, tokens, animations)
├── app.js              # Live simulations, Chart.js, AI assistant logic
├── assets/
│   ├── hero_interior.png   # AI-generated Scandinavian interior hero image
│   └── ai_brain.png        # AI brain visualization for insight panel
└── reference/
    └── Micro-Climate Negotiator.docx   # Original design brief
```

---

## 🚀 Features

### Landing Page
- Floating glass navigation with blur backdrop
- Hero section with animated floating preview cards (Comfort Score gauge, AI Status, Energy Saved)
- Independent spring-physics float animations on each card
- Features strip, 3-step How It Works, and full-width CTA band

### Dashboard — Overview
- **4 live metric cards** — Temperature, Humidity, Light Level, Comfort Score (SVG donut gauge)
- All values update every **3 seconds** with exponential smoothing simulation
- **Canvas sparkline** mini-charts that redraw in real time
- Device status grid with **toggle switches** (Ceiling Fan, Window Vent, Exhaust Fan, Relay)
- **AI Insight panel** with animated neural network SVG, rotating insight text, and confidence bar
- **Quick Actions** (Boost Ventilation, Activate Cooling, Ask AI) with toast feedback
- **Environmental Trend chart** — Chart.js line chart with 24h / 7d / 30d range selector

### Dashboard — AI Assistant
- Chat interface with typing animation (3-dot bounce)
- Context-aware AI responses that read **live sensor state** (temperature, humidity, comfort score)
- Suggestion chips for common queries

### Dashboard — Analytics
- Two Chart.js charts (Temperature + Humidity, Comfort Score over time)
- Time range selector updates charts live
- 4 stat summary cards with trend indicators

### Dashboard — Decision Logs
- Timeline of AI decisions with color-coded type dots
- Filter by All / Actions / Deferred
- 7 pre-populated realistic AI decisions with confidence badges

### Dashboard — Devices & Settings
- Detailed device cards with speed slider (fan), location labels, power readings
- Settings panel: comfort preferences, AI behavior toggles, notification controls

---

## ⚡ Live Simulations

| Metric | Base Value | Variance | Update Rate |
|---|---|---|---|
| Temperature | 28.4 °C | ± 2 °C | 3 seconds |
| Humidity | 61 % | ± 6 % | 3 seconds |
| Light Level | 320 lux | ± 50 lux | 3 seconds |
| Comfort Score | 82 / 100 | ± 5 pts | 3 seconds |
| Energy Saved | 1.42 kWh | incrementing | 3 seconds |
| Sparklines | rolling 20-pt canvas | — | 3 seconds |
| AI Insight Text | 5 rotating insights | — | ~90 seconds |
| Current Decision | 4 rotating states | — | random |
| Live Clock | — | — | 1 second |

All simulations use **exponential smoothing** (`val = val * 0.75 + target * 0.25`) for natural, organic-feeling fluctuations.

---

## 🎨 Design System

### Color Palette

| Token | Hex | Usage |
|---|---|---|
| Background | `#F7F8FB` | Page background |
| Surface | `rgba(255,255,255,0.92)` | Glass cards |
| Accent Blue | `#0A84FF` | Primary actions, links |
| Accent Purple | `#5E5CE6` | AI elements |
| Accent Green | `#30D158` | Success, optimal states |
| Accent Orange | `#FF9F0A` | Warnings |
| Text Primary | `#1C1C1E` | Main text |
| Text Secondary | `#6E6E73` | Supporting text |

### Key CSS Techniques
- **Glassmorphism**: `backdrop-filter: blur(20px) saturate(1.8)` on all surfaces
- **Spring animations**: `cubic-bezier(0.34, 1.56, 0.64, 1)` for hover/active states
- **Float keyframes**: Independent `@keyframes float1/2/3` on hero preview cards
- **CSS Custom Properties**: Full design token system via `:root` variables
- **Pulse animation**: Green beacon on AI status indicators

### Typography
- **Primary**: `Inter` (Google Fonts)
- **Fallback**: `-apple-system`, `SF Pro Display`, `BlinkMacSystemFont`
- Display sizes: 42–96px, weight 700–800
- Letter spacing: `−0.02em` to `−0.03em` on large headings

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Structure | Vanilla HTML5 |
| Styling | Vanilla CSS3 (no framework) |
| Logic | Vanilla JavaScript (ES6+) |
| Charts | [Chart.js v4.4.2](https://www.chartjs.org/) via CDN |
| Fonts | [Google Fonts — Inter](https://fonts.google.com/specimen/Inter) |
| Images | AI-generated via Antigravity |

**Zero build step. Zero dependencies to install. Just open `index.html`.**

---

## 📐 Design Philosophy

> *"The interface should never feel busy, technical, cluttered, or aggressive. Every element should feel intentional. Whitespace is a feature."*

Inspired by:
- **Apple Home App** — card-based environmental controls
- **Apple Intelligence** — calm, confident AI presentation
- **Linear** — precision and minimal information density
- **iOS 26/27 concepts** — liquid glass surfaces and layered depth

---

## 🧑‍💻 Author

**T. Mohammed Hussain**
[github.com/octane786astra-beep](https://github.com/octane786astra-beep)

---

## 📄 License

MIT — free to use, modify, and distribute.
