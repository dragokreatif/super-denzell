# Super Denzell

A single-file 3D anime fighter built with Three.js. Play as Denzell, Adel, Anakki or your own custom Friend, power up through 10 Super forms, and explore the lobby village, Pet Park and the Moon.

## Features
- 3D arena fights with waves, bosses, combos and 10 transformation forms
- Characters: Denzell, Adel, Anakki and a customizable Friend
- Lobby village: fishing, treasure hunt, weather and seasons, ring race, hot air balloon, home plot
- Pet Park and Moon areas
- Tag-team fights, Season Pass (30 free tiers), story chapters, replay and photo mode
- Chaos Mode, Hide & Seek (solo and online), secret codes
- Touch and keyboard controls, graphics presets for tablets and phones

## Play
- **Online:** https://dragokreatif.github.io/super-denzell/
- **Offline:** open `index.html` in a modern browser. No install or server is needed.

## How to play
1. Pick a character and a game mode on the start screen.
2. Fight with strikes and ki attacks. Strikes build ki, and ki powers your bolts and beam.
3. Getting hit fills the **rage bar**. When it is full you transform into a stronger Super form (10 in total). Each form hits harder and moves faster.
4. Win waves and bosses to earn Power Stones and Season Pass tiers. Between fights, visit the lobby village, Pet Park and the Moon.

### Game modes
| Mode | What it is |
| --- | --- |
| Story | 4 chapters, 4 Wardens, 4 stages, with a short story between chapters |
| Survival | Endless waves, a boss every 5th wave. Beat your best score |
| Boss Rush | Fight every Warden in a row, each with 3 phases |
| Time Attack | 3 minutes on the clock, every kill adds 2 seconds |
| Hardcore | Enemies hit twice as hard, no healing between waves, no Last Stand |
| Swarm | Huge waves of weak enemies. Use Ground Slam and area moves |
| Daily Challenge | Same waves and one rule twist for everyone each day (UTC). Tracks today's best score and a day streak |
| Training | A dummy, unlimited ki, any form. Shows your damage per second |
| Pet Park | No enemies. Feed, pat and play ball with the animals |
| Co-op | Two players on one keyboard |
| Online co-op | Up to 4 players over the internet (see below) |

### Controls (keyboard)
| Key | Action |
| --- | --- |
| WASD / arrows | Move (relative to the camera) |
| Space (hold) | Jump, keep holding to fly |
| J | Strike combo, builds ki |
| K | Ki bolt (6 ki) |
| L | Lance beam (40 ki) |
| C (hold) | Charge ki |
| U | Special move, changes with your form |
| B (hold) | Spirit Bomb: hold to charge, release to throw |
| Shift | Dash. Dash right before a hit lands for a perfect dodge |
| Tab / F | Lock on to an enemy, press again to switch |
| T (hold) | Power up when rage is full |
| Z | Swap to another form you have reached |
| V (in air) | Ground Slam |
| H (hold) | Heal while standing still |
| Drag / Q E | Turn the camera |
| Esc / P | Pause |
| M | Music on / off |

Co-op player 2: arrows move, Enter flies, `.` punch, `/` bolt, `,` charge.
On phones and tablets, use the on-screen stick and buttons. The in-game **Controls** button lists every key.

## Build
The game is written as several source files that `build.py` joins into one `index.html`.

```
python3 build.py
```

Source files:
- `index.base.html`: page and core game
- `ext*.js`: feature modules, in load order
- `ext.css`: styles

## Online play
1. One player opens **Play online** and chooses **Host**. A room code appears.
2. Up to 3 friends open the same page, choose **Join** and type the code.
3. The host starts the fight. Press Enter to chat.

Online rooms use claude.ai rooms when the game runs inside claude.ai. On any other site (GitHub Pages and so on) they use free peer-to-peer connections through [Trystero](https://github.com/dmotz/trystero) with public BitTorrent trackers, so no server is needed. If players cannot connect, try another network: strict firewalls can block peer-to-peer links, and there are no TURN relay servers. The Trystero bundle lives in `vendor/trystero-torrent.min.js` and `build.py` inlines it into `index.html`. The adapter is `ext38.js`.

## Credits
Made by Denzell Games. Built with [Three.js](https://threejs.org).
