/**
 * Receptor System - Visual feedback for lane inputs
 */
export class Receptor {
    constructor(lane) {
        this.pressed = false;
        this.pressTime = 0;
        this.flashTime = 0;
        this.scale = 1.0;
        this.lane = lane;
    }
    /**
     * Trigger press animation
     */
    press() {
        this.pressed = true;
        this.pressTime = Date.now();
        this.scale = 1.2;
    }
    /**
     * Release press
     */
    release() {
        this.pressed = false;
        this.scale = 1.0;
    }
    /**
     * Flash on hit
     */
    flash() {
        this.flashTime = Date.now();
        this.scale = 1.3;
    }
    /**
     * Update animation
     */
    update() {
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
    getScale() {
        if (this.flashTime > 0) {
            return 1.3;
        }
        return this.scale;
    }
}
export class ReceptorManager {
    constructor() {
        this.receptors = [];
        for (let i = 0; i < 4; i++) {
            this.receptors.push(new Receptor(i));
        }
    }
    /**
     * Get receptor for a lane
     */
    getReceptor(lane) {
        return this.receptors[lane];
    }
    /**
     * Press receptor
     */
    press(lane) {
        this.receptors[lane].press();
    }
    /**
     * Release receptor
     */
    release(lane) {
        this.receptors[lane].release();
    }
    /**
     * Flash receptor on hit
     */
    flash(lane) {
        this.receptors[lane].flash();
    }
    /**
     * Update all receptors
     */
    update() {
        this.receptors.forEach(receptor => receptor.update());
    }
    /**
     * Get all receptors
     */
    getAll() {
        return this.receptors;
    }
}
