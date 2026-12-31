# MOSQUITO — on a summer night

First-person 3D mosquito stealth browser game built with **Vite** and **Three.js**.

Fly through the torn window screen at dusk, follow their breath to locate warm skin, drink **8.0 mg** of blood (banking at least `2.0 mg` per trip back outside), and dart away before they slap you.

## Features

- Dusk suburban house exterior with flower bushes, fireflies, glowing rooftop marquee banner, torn window screen portal, and outdoor bug zapper
- Living room interior with TV wall, dining nook, rug, couch, pizza on coffee table, floor lamp, sleeping orange dog, and old socks easter egg
- Articulated NPCs (**Grandpa**, **Aunty**, **Marcus**, **Uncle**) with breathing, fidgeting, scratching reactions, warm-skin bite spots, and giant 3D slapping hand
- Escalation states: **BUZZED** → **FLUSHED** → **FEVERISH** (lights turn on and bug zapper powers up)
- Procedural **Web Audio** sound engine (wing buzz, heartbeat, slurp, dart whoosh, slap crack, light switch, zapper hum, banking chime) + whispered **Web Speech API** narrator and subtitles
- Full **keyboard controls** plus optional mouse look

## Controls

| Action | Control |
| --- | --- |
| Fly forward / left / back / right | `W` `A` `S` `D` |
| Ascend / Descend | `Space` / `C` (or `Q` / `E`) |
| Turn & pitch | `←` `→` `↑` `↓` (or click canvas for Mouse Look; `Esc` releases cursor) |
| Dart / dodge incoming hand | `Shift` |
| Land & drink warm skin | Hold `F` / `Enter` / Left Click |
| Follow their breath (`WARM SKIN` & `OLD SOCKS`) | Hold `R` / Right Click |
| Pause | `P` |

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
