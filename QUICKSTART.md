# 🚀 Quick Start Guide

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Build the Game

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` folder.

## Step 3: Add Audio File

**IMPORTANT**: You need to add an audio file for the example song to work!

1. Place an MP3 file at: `songs/exampleSong/audio.mp3`
2. The audio should be at least 20 seconds long (matching the chart duration)

You can use any MP3 file for testing, or create a simple test track.

## Step 4: Start a Web Server

The game requires a web server (cannot run from `file://` due to CORS).

### Option A: Use the included Python server
```bash
python3 run_game.py
```

### Option B: Use Python's built-in server
```bash
python3 -m http.server 8000
```

### Option C: Use Node.js http-server
```bash
npx http-server
```

### Option D: Use PHP
```bash
php -S localhost:8000
```

## Step 5: Open in Browser

Navigate to:
```
http://localhost:8000
```

You should see the song select screen with "Example Song"!

## 🎮 Controls

- **Left Arrow** (←) = Left lane
- **Down Arrow** (↓) = Down lane  
- **Up Arrow** (↑) = Up lane
- **Right Arrow** (→) = Right lane

## 🐛 Troubleshooting

**"Failed to load chart" or "Failed to load meta"**
- Make sure you're using a web server (not opening HTML directly)
- Check that `songs/exampleSong/chart.json` and `meta.json` exist

**"Failed to load audio"**
- Make sure `songs/exampleSong/audio.mp3` exists
- Check browser console for CORS errors
- Verify the file path is correct

**Game doesn't start**
- Open browser console (F12) and check for errors
- Make sure `npm run build` completed successfully
- Verify `dist/main.js` exists

**Notes don't appear**
- Check that the chart.json format is correct
- Verify note times are in milliseconds
- Ensure lanes are 0-3

## 📝 Next Steps

- Add more songs (see README.md for instructions)
- Customize keybinds in `config.json`
- Edit charts to create your own patterns
- Adjust note speed and hit position in `config.json`

Enjoy playing! 🎵

