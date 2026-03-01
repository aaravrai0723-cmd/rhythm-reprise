# Custom Song Card Images

You can replace the entire song button in the song selection screen with a custom image, just like the receptor sprites!

## How to Add a Custom Card Image

### Option 1: Place an image file in your song folder

Place an image file in your song's folder with one of these names:
- `card.png`
- `card.jpg`
- `card.jpeg`
- `card.webp`
- `button.png`
- `button.jpg`
- `button.jpeg`
- `button.webp`

The game will automatically look for these files and use them to replace the entire song button.

### Option 2: Specify in meta.json

Add a `card` field to your `meta.json` file:

```json
{
  "title": "My Song",
  "artist": "Artist Name",
  "bpm": 120,
  "difficulty": "Hard",
  "card": "/songs/mySong/customCard.png"
}
```

## Recommended Image Dimensions

For best results and clean scaling, use these dimensions:

- **Aspect Ratio**: 6:1 (width:height) - This is the most important!
- **Format**: PNG with transparency (recommended) or JPG

The button has a `max-width: 600px` and images will automatically scale down cleanly while maintaining their aspect ratio.

### Example Dimensions (all work perfectly):
- **600x100px** (6:1 ratio) ✅ Standard size
- **1200x200px** (6:1 ratio) ✅ Will scale down to 600x100px cleanly
- **1800x300px** (6:1 ratio) ✅ Will scale down to 600x100px cleanly
- **3000x500px** (6:1 ratio) ✅ Will scale down to 600x100px cleanly

**Key Point**: As long as you maintain the **6:1 aspect ratio** (width is 6x the height), any size will scale down perfectly without distortion!

### Other Aspect Ratios:
- **600x120px** (5:1 ratio) - Slightly taller, will scale proportionally
- **800x133px** (6:1 ratio) - Will scale down to 600px width

The image scaling uses `object-fit: contain` which ensures:
- No stretching or distortion
- Maintains original aspect ratio
- Crisp, clear display at all screen sizes
- Automatic clean scaling for any size with matching aspect ratio

## How It Works

- If a custom card image is found, it will **replace the entire button** (background, border, etc.)
- The song title text will be hidden when a custom image is used
- The image will automatically scale to fit the button size (maintaining aspect ratio)
- If no custom image is found, the default gradient button with text will be used

## Supported Formats

- PNG (recommended for transparency)
- JPG/JPEG
- WebP

## Example

```
/songs/mySong/
  ├── audio.mp3
  ├── chart.json
  ├── meta.json
  └── card.png  ← Your custom card image here!
```

The custom card image will automatically replace the song button in the selection screen!

