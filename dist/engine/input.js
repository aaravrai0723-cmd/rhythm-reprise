/**
 * Input Engine - Handles keyboard input and keybind management
 * Supports customizable keybinds from config
 */
export class InputEngine {
    constructor(keybinds) {
        this.pressedKeys = new Set();
        this.keyDownCallbacks = new Map();
        this.keyUpCallbacks = new Map();
        this.laneToKey = new Map();
        this.keybinds = keybinds;
        this.updateLaneMapping();
        this.setupEventListeners();
    }
    updateKeybinds(keybinds) {
        this.keybinds = keybinds;
        this.updateLaneMapping();
    }
    updateLaneMapping() {
        // Map lanes to keys: 0=Left, 1=Down, 2=Up, 3=Right
        this.laneToKey.set(0, this.keybinds.left);
        this.laneToKey.set(1, this.keybinds.down);
        this.laneToKey.set(2, this.keybinds.up);
        this.laneToKey.set(3, this.keybinds.right);
    }
    setupEventListeners() {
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
    isKeyPressed(keyCode) {
        return this.pressedKeys.has(keyCode);
    }
    /**
     * Check if a lane key is pressed
     */
    isLanePressed(lane) {
        const keyCode = this.laneToKey.get(lane);
        return keyCode ? this.isKeyPressed(keyCode) : false;
    }
    /**
     * Get all currently pressed lanes
     */
    getPressedLanes() {
        const pressed = [];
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
    onKeyDown(keyCode, callback) {
        if (!this.keyDownCallbacks.has(keyCode)) {
            this.keyDownCallbacks.set(keyCode, []);
        }
        this.keyDownCallbacks.get(keyCode).push(callback);
    }
    /**
     * Register callback for key up
     */
    onKeyUp(keyCode, callback) {
        if (!this.keyUpCallbacks.has(keyCode)) {
            this.keyUpCallbacks.set(keyCode, []);
        }
        this.keyUpCallbacks.get(keyCode).push(callback);
    }
    /**
     * Remove all callbacks
     */
    clearCallbacks() {
        this.keyDownCallbacks.clear();
        this.keyUpCallbacks.clear();
    }
    /**
     * Get key code for a lane
     */
    getLaneKeyCode(lane) {
        return this.laneToKey.get(lane);
    }
}
