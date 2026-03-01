# 🎵 Rhythm Reprise

An advanced 4-lane rhythm game that combines the perspective highway of Guitar Hero with the arrow-based gameplay and timing feedback of Friday Night Funkin'.

## 🎮 Features

- **4-Lane Highway**: Left, Down, Up, Right lanes with unique colors
- **Perspective Effect**: Highway narrows toward the top (Guitar Hero style)
- **Multiple Note Types**:
  - Tap notes (single hits)
  - Chord notes (multiple lanes simultaneously)
  - Hold/Sustain notes (press and hold)
- **FNF-Style Feedback**: SICK / GOOD / BAD / MISS ratings with floating text
- **Combo System**: Build combos for score multipliers
- **Song Select UI**: Browse and select from available songs
- **Customizable Keybinds**: Configure controls in `config.json`
- **Precise Timing**: Web Audio API for frame-perfect timing

## 🚀 Quick Start

### Prerequisites

- Node.js (for TypeScript compilation)
- A web server (required for loading audio files)

### Installation

1. Install TypeScript (if not already installed):
```bash
npm install
```

2. Compile TypeScript:
```bash
npm run build
```

3. Start a local web server. You can use the included Python script:
```bash
python3 run_game.py
```

Or use any other web server:
```bash
# Python 3
python3 -m http.server 8000

# Node.js (http-server)
npx http-server

# PHP
php -S localhost:8000
```

4. Open your browser and navigate to:
```
http://localhost:8000
```

## 📁 Project Structure

```
Rhythm Reprise/
├── src/
│   ├── engine/
│   │   ├── audio.ts          # Web Audio API engine
│   │   ├── timing.ts          # Timing calculations
│   │   ├── renderer.ts        # Canvas rendering with perspective
│   │   └── input.ts           # Keyboard input handling
│   ├── gameplay/
│   │   ├── highway.ts         # Main highway system
│   │   ├── notes.ts           # Tap note system
│   │   ├── sustains.ts        # Hold/sustain note system
│   │   ├── receptors.ts       # Visual receptor feedback
│   │   ├── scoring.ts         # FNF-style scoring
│   │   ├── chartLoader.ts     # Chart file loading
│   │   └── gameScene.ts       # Main gameplay scene
│   ├── ui/
│   │   ├── songSelect.ts      # Song selection UI
│   │   └── HUD.ts             # Gameplay HUD
│   └── main.ts                # Entry point
├── assets/
│   └── sprites/               # Sprite assets (optional)
├── songs/
│   └── exampleSong/
│       ├── audio.mp3          # Audio file
│       ├── chart.json         # Chart data
│       └── meta.json          # Song metadata
├── config.json                # Game configuration
├── index.html                 # Main HTML file
├── styles.css                 # Styles
└── README.md                  # This file
```

## 🎵 Adding Songs

### Step 1: Create Song Folder

Create a new folder in `/songs/` with your song name:
```
songs/yourSongName/
```

### Step 2: Add Audio File

Place your audio file (MP3 format recommended) in the song folder:
```
songs/yourSongName/audio.mp3
```

### Step 3: Create Chart File

Create `chart.json` with the following format:

```json
{
  "bpm": 160,
  "offset": 0,
  "notes": [
    { "time": 1000, "lanes": [0], "type": "tap" },
    { "time": 2000, "lanes": [1, 3], "type": "tap" },
    { "time": 3000, "lanes": [2], "type": "hold", "endTime": 5000 }
  ]
}
```

**Lane Mapping:**
- `0` = Left (←)
- `1` = Down (↓)
- `2` = Up (↑)
- `3` = Right (→)

**Note Types:**
- `tap`: Single hit note (can include multiple lanes for chords)
- `hold`: Hold note (requires `endTime` field)

**Time Format:** All times are in milliseconds from the start of the song.

### Step 4: Create Meta File

Create `meta.json`:

```json
{
  "title": "Your Song Title",
  "artist": "Artist Name",
  "bpm": 160,
  "difficulty": "Easy",
  "duration": 60000
}
```

### Step 5: Update Manifest

Add your song to `/songs/manifest.json`:

```json
{
  "songs": [
    "exampleSong",
    "yourSongName"
  ]
}
```

## ⚙️ Configuration

Edit `config.json` to customize the game:

```json
{
  "keys": {
    "left": "ArrowLeft",
    "down": "ArrowDown",
    "up": "ArrowUp",
    "right": "ArrowRight"
  },
  "noteSpeed": 1.0,
  "hitPositionY": 520,
  "highwayPerspective": true,
  "showDebug": false
}
```

**Key Codes:** Use standard JavaScript key codes (e.g., `"KeyA"`, `"KeyS"`, `"ArrowLeft"`, etc.)

## 🎯 Scoring System

### Timing Windows
- **SICK**: ±22ms (350 points)
- **GOOD**: ±55ms (200 points)
- **BAD**: ±95ms (50 points)
- **MISS**: >95ms (0 points, breaks combo)

### Combo Multiplier
- Every 10 combo = +0.1x score multiplier
- Example: 20 combo = 1.2x multiplier

### Sustain Notes
- Initial hit scored normally
- Sustain ticks add bonus points
- Releasing early breaks combo

## 🛠️ Development

### Building

Compile TypeScript:
```bash
npm run build
```

Watch mode (auto-compile on changes):
```bash
npm run dev
```

### Code Structure

- **Engine**: Core systems (audio, timing, rendering, input)
- **Gameplay**: Game-specific logic (notes, scoring, highway)
- **UI**: User interface components (song select, HUD)

## 📝 Chart Editing Tips

1. **Start Simple**: Begin with single-lane tap notes
2. **Use BPM**: Calculate note spacing based on BPM
   - 60 BPM = 1000ms per beat
   - 120 BPM = 500ms per beat
   - 160 BPM = 375ms per beat
3. **Test Frequently**: Playtest your charts as you create them
4. **Offset Adjustment**: Use the `offset` field to sync audio with chart

## 🐛 Troubleshooting

**Audio doesn't play:**
- Ensure you're using a web server (not file://)
- Check browser console for CORS errors
- Verify audio file path is correct

**Notes don't appear:**
- Check chart.json format is valid
- Verify note times are in milliseconds
- Ensure lanes are 0-3

**Timing feels off:**
- Adjust the `offset` value in chart.json
- Check BPM is correct
- Verify audio file is synced properly

## 📄 License

This project is open source and available for modification and distribution.

## 🙏 Credits

Inspired by:
- **Guitar Hero** - Perspective highway design
- **Friday Night Funkin'** - Arrow gameplay and timing feedback

---

Enjoy playing and creating charts! 🎸🎹

