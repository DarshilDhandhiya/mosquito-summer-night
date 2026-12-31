# MOSQUITO — on a summer night

First-person 3D mosquito stealth browser game built with **Vite** and **Three.js**.

Fly through the torn window screen at dusk, follow their breath to locate warm skin, drink **8.0 mg** of blood (banking at least `2.0 mg` per trip back outside), and dart away before they slap you.

## Features

- Starfield dusk sky with moon, sunset clouds, stepping-stone garden path, fireflies, hanging string fairy lights, multi-petal flowers with **nectar orbs** (`+100% DART` refill), glowing rooftop marquee banner, torn window screen portal, and outdoor bug zapper
- Lived-in living room with billowing curtains, spinning ceiling fan hazard, floating golden dust motes, glowing `21:47` digital wall clock, TV wall, dining nook, rug, couch, pizza/soda cans/remote on coffee table, floor lamp, sleeping orange dog, and old socks easter egg
- Upgraded NPCs (**Grandpa** with round glasses & snores, **Aunty**, **Marcus** with glowing phone, sleepy **Uncle**) with eyebrows that tilt angrily as awareness rises, noses, ears, floating `z` snores, warm-skin bite spots, and giant 3D slapping hand
- **Compass radar bar**, **sleepy sip bonus (`1.35×` speed, half awareness)**, **variety `STREAK` combos (`+0.3 mg` bonus)**, **FOV dart kick**, micro screen shake, and saved **Best Escape Time** (`localStorage`)
- Escalation states: **BUZZED** → **FLUSHED** → **FEVERISH** (lights turn on and bug zapper pulls/zaps outside)
- Procedural **Web Audio** sound engine (wing buzz, summer night crickets, heartbeat, slurp, dart whoosh, slap crack, dog ruff, zapper hum, nectar sparkle, streak chimes, light switch, banking chime) + whispered **Web Speech API** narrator and subtitles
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
