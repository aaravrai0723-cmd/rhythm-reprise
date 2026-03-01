/**
 * Input Engine - Handles keyboard input and keybind management
 * Supports customizable keybinds from config
 */

export interface Keybinds {
    left: string;
    down: string;
    up: string;
    right: string;
}

export type LaneKey = 'left' | 'down' | 'up' | 'right';

export class InputEngine {
    private keybinds: Keybinds;
    private pressedKeys: Set<string> = new Set();
    private keyDownCallbacks: Map<string, (() => void)[]> = new Map();
    private keyUpCallbacks: Map<string, (() => void)[]> = new Map();
    private laneToKey: Map<number, string> = new Map();

    constructor(keybinds: Keybinds) {
        this.keybinds = keybinds;
        this.updateLaneMapping();
        this.setupEventListeners();
    }

    updateKeybinds(keybinds: Keybinds): void {
        this.keybinds = keybinds;
        this.updateLaneMapping();
    }

    private updateLaneMapping(): void {
        // Map lanes to keys: 0=Left, 1=Down, 2=Up, 3=Right
        this.laneToKey.set(0, this.keybinds.left);
        this.laneToKey.set(1, this.keybinds.down);
        this.laneToKey.set(2, this.keybinds.up);
        this.laneToKey.set(3, this.keybinds.right);
    }

    private setupEventListeners(): void {
        window.addEventListener('keydown', (e) => {
            const code = e.code;
            if (!this.pressedKeys.has(code)) {
                this.pressedKeys.add(code);
                const callbacks = this.keyDownCallbacks.get(code);
                if (callbacks) {
                    callbacks.forEach(cb => cb());
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            const code = e.code;
            this.pressedKeys.delete(code);
            const callbacks = this.keyUpCallbacks.get(code);
            if (callbacks) {
                callbacks.forEach(cb => cb());
            }
        });
    }

    /**
     * Check if a specific key is currently pressed
     */
    isKeyPressed(keyCode: string): boolean {
        return this.pressedKeys.has(keyCode);
    }

    /**
     * Check if a lane key is pressed
     */
    isLanePressed(lane: number): boolean {
        const keyCode = this.laneToKey.get(lane);
        return keyCode ? this.isKeyPressed(keyCode) : false;
    }

    /**
     * Get all currently pressed lanes
     */
    getPressedLanes(): number[] {
        const pressed: number[] = [];
        for (let lane = 0; lane < 4; lane++) {
            if (this.isLanePressed(lane)) {
                pressed.push(lane);
            }
        }
        return pressed;
    }

    /**
     * Register callback for key down
     */
    onKeyDown(keyCode: string, callback: () => void): void {
        if (!this.keyDownCallbacks.has(keyCode)) {
            this.keyDownCallbacks.set(keyCode, []);
        }
        this.keyDownCallbacks.get(keyCode)!.push(callback);
    }

    /**
     * Register callback for key up
     */
    onKeyUp(keyCode: string, callback: () => void): void {
        if (!this.keyUpCallbacks.has(keyCode)) {
            this.keyUpCallbacks.set(keyCode, []);
        }
        this.keyUpCallbacks.get(keyCode)!.push(callback);
    }

    /**
     * Remove all callbacks
     */
    clearCallbacks(): void {
        this.keyDownCallbacks.clear();
        this.keyUpCallbacks.clear();
    }

    /**
     * Get key code for a lane
     */
    getLaneKeyCode(lane: number): string | undefined {
        return this.laneToKey.get(lane);
    }
}

