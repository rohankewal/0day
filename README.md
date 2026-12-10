# 0 DAY

**A satirical malware outbreak strategy game that runs in your browser.** Design a computer virus, release it on the world, evolve it, and watch devices and infrastructure fall, all before the defenders ship a patch.

### ▶ [Play it now: 0day-delta.vercel.app](https://0day-delta.vercel.app)

![0 DAY gameplay: choosing a malware type, infection spreading across the world map, infrastructure collapsing and breaking news](docs/demo.gif)

---

## Features

- **Six malware types, each with its own win condition.** Worm (infect 90% of unpatched devices), Ransomware (extort $120B), Botnet (knock out telecom everywhere, with an aim-the-botnet ability), Spyware (steal 600 PB), Wiper (brick 85% of devices) and GridLock (black out every power grid).
- **A living world map.** 28 regions and about 10.4 billion devices drawn as a dot matrix, linked by undersea fibre cables and land borders. Watch infections travel along the cables, regions go dark in blackouts and patched devices turn blue. Drag to pan; scroll, pinch or double-click to zoom.
- **Six types of critical infrastructure:** power grids, banks, telecom, hospitals, transport, and water and industry. Each is a marker on the map that degrades, pulses under attack and collapses, with real knock-on effects. Blackouts slow your spread, a banking collapse cuts patch funding, and a telecom outage stalls the patch rollout.
- **A 61-node upgrade lab** across three trees: Vectors (phishing → poisoned update servers), Payloads (pop-up ads → `rm -rf /*`) and Evasion (rootkits, air-gap jumping, deleting the kill switch you hard-coded "temporarily").
- **Defenders that react.** Detection rises with noise; researchers then build a patch while regions escalate from advisories to emergency patching, cutting their cables and switching off the internet. Click blue intel packets to set the patch back.
- **Satire everywhere:** a live news ticker and a breaking-news sidebar ("Router last rebooted in 2014 declared protected heritage site").
- Three difficulties, autosave and continue, a local leaderboard, a stats screen with charts, synthesised sound, keyboard shortcuts and a mobile layout.

## Tech

Vanilla JavaScript, HTML and CSS: **no framework, no build step, no dependencies.**

| File | Responsibility |
| --- | --- |
| [`js/data.js`](js/data.js) | World regions (outlines, device counts, security), cables and borders, the upgrade trees, malware types, difficulties, headlines |
| [`js/sim.js`](js/sim.js) | Pure, DOM-free simulation: day-by-day spread, cleanup, infrastructure damage, detection, patch research and rollout, regional escalation, income, win/lose rules |
| [`js/map.js`](js/map.js) | Canvas 2D renderer: dot-matrix world from point-in-polygon tests, cached layers, pan/zoom/pinch, cable arcs, travelling packets, infrastructure markers |
| [`js/ui.js`](js/ui.js) | Screens, HUD, lab, stats, breaking news, tooltips, popups |
| [`js/main.js`](js/main.js) | Game loop with fixed-step ticks, speed control, localStorage save/load, analytics events, keyboard input |
| [`js/audio.js`](js/audio.js) | WebAudio-synthesised sound effects and ambient drone (no audio files) |

## Testing and balancing

The simulation has no DOM dependencies, so it can be tested headlessly in Node.

```bash
node tests/fuzz.js      # 216 randomised games; checks invariants every simulated day
node tests/balance.js   # near-optimal bot plays every type × difficulty; prints win rates
```

- **Fuzz test.** Random purchases, uninstalls, botnet targeting and save/load round-trips, checking that device counts never go negative or overflow, infrastructure stays within 0–100, headlines are well-formed and every game ends. It caught unwinnable-state stalls and post-patch stalemates during development.
- **Balance bot.** Used to tune spread, detection and research rates so Easy is almost always a win, Normal usually is, and Hard is a real fight.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Roadmap

Planned features (world events with choices, active abilities, a daily seeded challenge, shareable end cards and more) are in [ROADMAP.md](ROADMAP.md).

---

<sub>A work of satire. All malware in this game is fictional and the simulation is deliberately abstract. Please update your router.</sub>
