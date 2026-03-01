# Custom Sprites

Place your custom sprite images in this folder to replace the default game sprites.

## Naming Convention

Name your sprites exactly as listed below. The game will automatically:
- Load them from this folder
- Rescale them to match the original button sizes
- Replace the default rendering

## Receptor Sprites (Note Hitters)

- `receptor_left.png` - Left arrow receptor (normal)
- `receptor_down.png` - Down arrow receptor (normal)
- `receptor_up.png` - Up arrow receptor (normal)
- `receptor_right.png` - Right arrow receptor (normal)
- `receptor_left_pressed.png` - Left arrow receptor (when pressed)
- `receptor_down_pressed.png` - Down arrow receptor (when pressed)
- `receptor_up_pressed.png` - Up arrow receptor (when pressed)
- `receptor_right_pressed.png` - Right arrow receptor (when pressed)

## Note Sprites (Optional)

- `note_left.png` - Left arrow note
- `note_down.png` - Down arrow note
- `note_up.png` - Up arrow note
- `note_right.png` - Right arrow note

## Supported Formats

- `.png` (recommended)
- `.jpg` / `.jpeg`
- `.webp`

## Size

Your sprites can be any size - they will be automatically rescaled to 60x60 pixels (the original receptor size).

## Example

1. Create a sprite image (e.g., `receptor_left.png`)
2. Place it in this folder (`/assets/sprites/custom/receptor_left.png`)
3. Refresh the game - your sprite will automatically replace the default receptor!

