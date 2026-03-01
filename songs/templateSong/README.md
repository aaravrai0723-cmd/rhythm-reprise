# Song Template

This is a template folder for creating a new song in Rhythm Reprise.

## Files Required

### 1. `meta.json` (Required)
Contains song metadata:
- `title`: Song title
- `artist`: Artist name
- `difficulty`: Difficulty level (e.g., "Easy", "Medium", "Hard", "Expert")
- `laneColors`: Optional array of 4 hex colors for each lane [left, down, up, right]

### 2. `chart.json` (Required)
Contains the chart data with notes:
- `offset`: Timing offset in seconds (usually 0)
- `notes`: Array of note objects
  - `time`: Note time in seconds (with decimals, e.g., 1.068)
  - `lanes`: Array of lane indices (0-3, where 0=left, 1=down, 2=up, 3=right)
  - `type`: "tap" or "hold"
  - `endTime`: For hold notes, the end time in seconds (optional for infinite holds)

### 3. `audio.mp3` (Required)
The audio file for the song. Must be named `audio.mp3`.

## Chart Format

### Tap Notes
```json
{
  "time": 1.5,
  "lanes": [0],
  "type": "tap"
}
```

### Hold Notes
```json
{
  "time": 2.0,
  "lanes": [1],
  "type": "hold",
  "endTime": 4.0
}
```

### Infinite Hold Notes
```json
{
  "time": 5.0,
  "lanes": [2],
  "type": "hold"
}
```
(No `endTime` field = infinite hold)

### Multi-lane Notes (Chords)
```json
{
  "time": 3.0,
  "lanes": [0, 2],
  "type": "tap"
}
```

## Time Format

All times are in **seconds with decimals**, like Rhythm Plus:
- `1.068` = 1.068 seconds
- `10.5` = 10.5 seconds
- `123.456` = 123.456 seconds

## Lane Mapping

- **Lane 0**: Left (default key: D)
- **Lane 1**: Down (default key: F)
- **Lane 2**: Up (default key: J)
- **Lane 3**: Right (default key: K)

## Optional Files

### `card.png` / `card.jpg` / `card.webp`
Custom card image for the song selection screen. Recommended aspect ratio: 6:1 (e.g., 600x100px or 1024x171px).

## Steps to Create Your Song

1. **Copy this template folder** and rename it to your song name (e.g., `mySong`)
2. **Edit `meta.json`** with your song's title, artist, and difficulty
3. **Add your `audio.mp3`** file to the folder (delete `AUDIO_PLACEHOLDER.txt`)
4. **Edit `chart.json`** to add your notes (times in seconds)
5. **Optional**: Add a custom `card.png` image
6. **Add the song to `songs/manifest.json`** - Add your folder name to the `songs` array

## Important: Folder Name Matters!

The folder name **must match** what you put in `manifest.json`. For example:

- If your folder is named `mySong`, add `"mySong"` to `manifest.json`
- If you rename the folder to `myNewSong`, update `manifest.json` to use `"myNewSong"`

Example `manifest.json`:
```json
{
  "songs": [
    "exampleSong",
    "mySong",
    "templateSong"
  ]
}
```

## Example Chart Entry

Here's a simple example with a few notes:

```json
{
  "offset": 0,
  "notes": [
    {"time": 1.0, "lanes": [0], "type": "tap"},
    {"time": 1.5, "lanes": [1], "type": "tap"},
    {"time": 2.0, "lanes": [2], "type": "tap"},
    {"time": 2.5, "lanes": [3], "type": "tap"},
    {"time": 3.0, "lanes": [0, 1, 2, 3], "type": "tap"},
    {"time": 4.0, "lanes": [1], "type": "hold", "endTime": 6.0}
  ]
}
```

## Tips


- Start with simple tap notes to test timing
- Use decimal precision for accurate timing (e.g., 1.068 instead of 1)
- Test your chart frequently to ensure notes align with the music
- Hold notes require both a start time and end time (unless infinite)
- Multi-lane notes (chords) are created by including multiple lane indices in the `lanes` array

