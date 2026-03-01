/**
 * Sprite Loader - Loads and manages custom sprites
 * Looks for sprites in /assets/sprites/custom/ folder
 * Auto-rescales to match original button sizes
 */

export interface SpriteInfo {
    image: HTMLImageElement;
    width: number;
    height: number;
    originalWidth: number;
    originalHeight: number;
}

export class SpriteLoader {
    private sprites: Map<string, SpriteInfo> = new Map();
    private basePath: string = '/assets/sprites/custom/';
    
    // Expected sizes for different sprite types
    private targetSizes: Map<string, number> = new Map([
        ['receptor_left', 60],
        ['receptor_down', 60],
        ['receptor_up', 60],
        ['receptor_right', 60],
        ['receptor_left_pressed', 60],
        ['receptor_down_pressed', 60],
        ['receptor_up_pressed', 60],
        ['receptor_right_pressed', 60],
    ]);

    /**
     * Load all custom sprites from the custom folder
     */
    async loadSprites(): Promise<void> {
        // Try to load common sprite names
        const spriteNames = [
            'receptor_left', 'receptor_down', 'receptor_up', 'receptor_right',
            'receptor_left_pressed', 'receptor_down_pressed', 'receptor_up_pressed', 'receptor_right_pressed',
            'note_left', 'note_down', 'note_up', 'note_right'
        ];

        const extensions = ['.png', '.jpg', '.jpeg', '.webp'];

        for (const name of spriteNames) {
            for (const ext of extensions) {
                try {
                    const path = `${this.basePath}${name}${ext}`;
                    const sprite = await this.loadSprite(path, name);
                    if (sprite) {
                        this.sprites.set(name, sprite);
                        console.log(`Loaded custom sprite: ${name}`);
                        break; // Found this sprite, move to next name
                    }
                } catch (e) {
                    // Try next extension
                    continue;
                }
            }
        }
    }

    /**
     * Load a single sprite image
     */
    private async loadSprite(path: string, name: string): Promise<SpriteInfo | null> {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const targetSize = this.targetSizes.get(name) || 60;
                const spriteInfo: SpriteInfo = {
                    image: img,
                    width: targetSize,
                    height: targetSize,
                    originalWidth: img.width,
                    originalHeight: img.height
                };
                resolve(spriteInfo);
            };
            img.onerror = () => {
                resolve(null); // Sprite not found, that's okay
            };
            img.src = path;
        });
    }

    /**
     * Get a sprite by name
     */
    getSprite(name: string): SpriteInfo | null {
        return this.sprites.get(name) || null;
    }

    /**
     * Check if a sprite exists
     */
    hasSprite(name: string): boolean {
        return this.sprites.has(name);
    }

    /**
     * Draw a sprite on canvas, auto-rescaled
     */
    drawSprite(
        ctx: CanvasRenderingContext2D,
        name: string,
        x: number,
        y: number,
        scale: number = 1.0,
        rotation: number = 0
    ): boolean {
        const sprite = this.getSprite(name);
        if (!sprite) return false;

        ctx.save();
        
        // Translate to center, rotate, then translate back
        ctx.translate(x, y);
        if (rotation !== 0) {
            ctx.rotate(rotation);
        }
        
        const finalWidth = sprite.width * scale;
        const finalHeight = sprite.height * scale;
        
        ctx.drawImage(
            sprite.image,
            -finalWidth / 2,
            -finalHeight / 2,
            finalWidth,
            finalHeight
        );
        
        ctx.restore();
        return true;
    }
}

