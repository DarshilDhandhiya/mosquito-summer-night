# MOSQUITO — on a summer night

First-person 3D mosquito stealth browser game built with **Vite** and **Three.js**.

Fly through the torn window screen at dusk, follow their breath to locate warm skin, drink **8.0 mg** of blood (banking at least `2.0 mg` per trip back outside), and dart away before they slap you.

## Features

- **Large Multi-Room House & Full Dusk Backyard:**
  - **Backyard:** Starfield twilight sky with moon & sunset clouds, branching trees, wooden fence perimeter, reflecting twilight pool, stepping-stone path, wooden patio deck, criss-crossing fairy string lights, multi-petal flowers with **teal nectar orbs** (`+100% DART`), outdoor bug zapper, fireflies, and **`DAD`** lounging outside with a cold drink
  - **Two Entrances/Exits:** Fly through the iconic **torn window screen** or the **cracked sliding patio glass door**
  - **Living Room:** Hardwood floors with PBR bump/roughness sheen, teal TV wall with dynamic screen glow, sectional sofa (**Grandpa**, **Aunty**, **Marcus**), pizza/soda cans/remote, armchair (**Uncle**), billowing curtains, spinning ceiling fan, digital wall clock (`21:47`), plush dog bed, and old socks easter egg
  - **Open-Plan Kitchen & Dining Hall:** Marble island with fruit bowl (sweet apple nectar), bar/dining area, subway tile backsplash, pendant lights, and stainless fridge
  - **Dark Bedroom:** Open doorway into a moody bedroom with queen bed, quilted comforter, glowing bedside lamp, AC unit pushing cool airflow, spinning ceiling fan, and **`MAYA`** sleeping with a bare foot poking out from under the blanket!
- **Realism & Smooth Post-Processing:** High-resolution procedural PBR maps (wood grain bump/roughness, plaster, fabric weave, marble, subway tile), **`RoomEnvironment` PMREM reflections**, subtle **`UnrealBloomPass`** glow, `2048×2048` soft shadows, dynamic TV color bounce, and spring-damped smooth flight + **`Ctrl` stealth glide**
- **Gameplay:** Pooled **compass radar bar**, **sleepy sip bonus (`1.35×` speed, half awareness)**, **variety `STREAK` combos (`+0.3 mg` bonus)**, **FOV dart kick**, escalation (`BUZZED` → `FLUSHED` → `FEVERISH`), saved **Best Escape Time** (`localStorage`), procedural **Web Audio** + whispered **Web Speech API** narrator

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
