# makefun-spot-difference-20261215

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/thepik261/makefun-spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/thepik261/makefun-spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Dua Lukisan Senja — 12 Scenes, 96 Differences, 4 Modes.** Two paintings of dusk hang side by side; the right one hides eight quiet changes — a lamp gone out, a pier renumbered 7→9, a koi turned white, a passenger vanished from the night train. Click either painting to ring a change on both sides, watch the big FOUND / LEFT counter, and clear the gallery: harbor, market, rice terraces, temple garden, night station, kite beach, mountain village, coral reef, autumn park, desert oasis, snowy cabin and city rooftop. Every scene is drawn fresh in canvas code (seeded scatter, so the panels are identical except the eight deliberate mutations) with generated WebAudio chimes — no assets, no network, no build step.

Four modes: **Classic** untimed, **Timed** countdown with three-mistake failure, **Blitz** 60 seconds where each find buys +4s, and **Daily** one seeded painting per day; Easy/Normal/Hard scale click radius, clock, hints and score. Streak bonuses, limited pulsing-ring hints, a 2.1× magnifier lens, star ratings (★★★ for a clean, hintless hunt), scene unlocks and best scores saved in localStorage.

Controls: click either painting · H hint · Z zoom lens · arrow keys move the golden crosshair, Enter/Space marks, Tab switches painting · P pause · M mute · 1–4 pick a mode · Esc gallery.

## Run it

```sh
python3 -m http.server 8080 --directory game   # then open http://localhost:8080
# hand-in check: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are staged deterministically with `?shot=cover|play|select|complete`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ajkq5baq&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
