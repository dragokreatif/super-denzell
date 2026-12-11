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
Open `index.html` in a modern browser, or use the hosted link (add it here after publishing).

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
Online rooms use claude.ai rooms when the game runs inside claude.ai. On any other site (GitHub Pages and so on) they use free peer-to-peer connections through [Trystero](https://github.com/dmotz/trystero) with public BitTorrent trackers, so no server is needed. The Trystero bundle lives in `vendor/trystero-torrent.min.js` and `build.py` inlines it into `index.html`. The adapter is `ext38.js`.

## Credits
Made by Denzell Games. Built with [Three.js](https://threejs.org).
