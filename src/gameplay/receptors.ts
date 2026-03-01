/**
 * Receptor System - Visual feedback for lane inputs
 */

export class Receptor {
    public lane: number;
    public pressed: boolean = false;
    public pressTime: number = 0;
    public flashTime: number = 0;
    public scale: number = 1.0;

    constructor(lane: number) {
        this.lane = lane;
    }

    /**
     * Trigger press animation
     */
    press(): void {
        this.pressed = true;
        this.pressTime = Date.now();
        this.scale = 1.2;
    }

    /**
     * Release press
     */
    release(): void {
        this.pressed = false;
        this.scale = 1.0;
    }

    /**
     * Flash on hit
     */
    flash(): void {
        this.flashTime = Date.now();
        this.scale = 1.3;
    }

    /**
     * Update animation
     */
    update(): void {
        const now = Date.now();
        
        // Animate scale back to normal
        if (this.scale > 1.0) {
            this.scale = Math.max(1.0, this.scale - 0.05);
        }

        // Reset flash after 100ms
        if (this.flashTime > 0 && now - this.flashTime > 100) {
            this.flashTime = 0;
        }
    }

    /**
     * Get current scale for rendering
     */
    getScale(): number {
        if (this.flashTime > 0) {
            return 1.3;
        }
        return this.scale;
    }
}

export class ReceptorManager {
    private receptors: Receptor[] = [];

    constructor() {
        for (let i = 0; i < 4; i++) {
            this.receptors.push(new Receptor(i));
        }
    }

    /**
     * Get receptor for a lane
     */
    getReceptor(lane: number): Receptor {
        return this.receptors[lane];
    }

    /**
     * Press receptor
     */
    press(lane: number): void {
        this.receptors[lane].press();
    }

    /**
     * Release receptor
     */
    release(lane: number): void {
        this.receptors[lane].release();
    }

    /**
     * Flash receptor on hit
     */
    flash(lane: number): void {
        this.receptors[lane].flash();
    }

    /**
     * Update all receptors
     */
    update(): void {
        this.receptors.forEach(receptor => receptor.update());
    }

    /**
     * Get all receptors
     */
    getAll(): Receptor[] {
        return this.receptors;
    }
}

