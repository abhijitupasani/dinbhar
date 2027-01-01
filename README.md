# Dinbhar — Your Day, Alive

**Dinbhar** is a mobile-first, installable PWA personal day tracker built as a single scrolling page where your daily habits, hydration, tasks, goals, and mood shape a living 3D floating island.

---

## Features

### Living 3D World
- **3D Floating Island** (Three.js / React Three Fiber) with a cinematic intro fly-in and orbit drag controls.
- **Real-Time Sky & Mood Lighting**: Sky, sun/moon arc, and ambient lighting follow local time (`Dawn`, `Morning`, `Noon`, `Afternoon`, `Dusk`, `Night`) and shift dynamically based on your mood check-in.
- **Live Data Bindings**:
  - **Water intake** smoothly raises the island's lake level.
  - **Average goal progress** grows the swaying 3D tree from bare branches to full blossom.
  - **Completed tasks** light up floating lanterns; pending tasks remain dim.
- **5 Selectable Worlds**: `Monsoon Sahyadri`, `Ocean` (Lv 1), `Space` (Lv 2), `Snow` (Lv 3), and `Neon City` (Lv 4).
- **Weather Effects**: `Auto` (follows the current season), `Clear`, `Rain`, `Storm` (lightning flashes), `Snow`, and `Petals`.
- **Interactive Taps**: Tap the lake to make fish jump, tap the tree to shed petals, tap lanterns to float them upward, and tap your pet companion to make it hop and spin.
- **Evolving Pet Companion**: Hatches and evolves across 4 stages (`Mystic Egg` → `Hatchling` → `Spirit Pet` → `Celestial Pet`) based on logged days.
- **Preview Full Bloom**: Toggle a maxed-out preview of the world without modifying saved data.
- **Low-Power 2D Fallback**: Switch to a lightweight 2D Canvas world anytime (also used automatically if WebGL is unavailable).

### Daily Tracking (Single Scrolling Page)
- **Daily Pulse (Summary Rings)**: Animated progress rings and count-up numbers for Water, Tasks, Fuel (kcal), and Goals, plus total days logged.
- **Water**: `+250 ml`, `+500 ml`, `-250 ml` controls, editable daily goal, and an animated liquid-wave orb.
- **Planner**: Add tasks with optional time, tick to complete, delete, switch dates (`Today`, `Yesterday`, `Tomorrow`, or any day), and **drag-and-drop** to reorder tasks.
- **Food**: One-tap Indian & everyday presets (`Roti`, `Rice`, `Dal`, `Sabzi`, `Poha`, `Idli`, `Chai`, `Paneer`, `Misal pav`) with approximate kcal, custom meal entry, and editable daily calorie target.
- **Goals**: Add milestones with target dates and step progress in `10%` increments.
- **Reading**: Rotating public-domain quotes with save/bookmark support, plus a personal book shelf (`Want to read`, `Reading`, `Finished`).
- **Habits & Year Heatmap**: Daily habit checklist with automatic streak tracking and a 52-week consistency heatmap.
- **Focus Timer**: `15m`, `25m`, `45m` presets with an animated SVG plant that grows from stem to flower as the timer runs.
- **Sleep & Mood**: Sleep duration slider (`0–12 hrs`), sleep quality (`Rested`, `Okay`, `Tired`), and mood check-in (`Radiant`, `Calm`, `Focused`, `Low`, `Stressed`).
- **Workout Log**: Quick-add presets (`Walk`, `Run`, `Yoga`, `Strength`, `Cycling`) or custom activities with duration tracking.
- **Expense Tracker**: Log daily expenses with amount (`₹`) and category (`Food`, `Travel`, `Shopping`, `Bills`, `Other`).
- **Journal with Photos**: Daily reflection notes with compressed photo attachments.

### Progression, Export & Polish
- **XP, Levels & Badges**: Cumulative XP from daily activity (missed days never erase progress), level progression, and 6 milestone badges.
- **Weekly Wrapped**: 3-slide animated 7-day story modal with bar charts for hydration, lanterns/focus, and habit consistency.
- **9:16 Reels Export**: One-tap export of the live world as a `1080×1920` PNG image or a short `.webm` video reel.
- **Optional Audio & Haptics**: Web Audio API rain/bird ambience and tap chimes (off by default) plus `navigator.vibrate` haptics where supported.
- **3-Screen Onboarding**: Quick first-run tour (skippable and replayable from Preferences).
- **Local-First Storage & Backup**: Daily reset with history preserved in `localStorage` and `IndexedDB`, plus full JSON backup & restore.

---

## Tech Stack
- **Framework**: Vite + React 19 + TypeScript
- **3D & Graphics**: Three.js, `@react-three/fiber`, `@react-three/drei`, HTML5 Canvas
- **Styling & Motion**: Tailwind CSS v4, Framer Motion, Lucide Icons
- **Typography**: `Bricolage Grotesque`, `Figtree`, `Newsreader`
- **PWA**: Web App Manifest (`public/manifest.webmanifest`) and Service Worker (`public/sw.js`)

---

## Getting Started

```bash
npm install
npm run dev
```

### Build for Production

```bash
npm run build
npm run preview
```
