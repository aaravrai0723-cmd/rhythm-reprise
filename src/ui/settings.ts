/**
 * Settings UI - Volume and keybind configuration
 */

import { Keybinds } from '../engine/input.js';

export interface Settings {
    volume: number;
    keybinds: Keybinds;
    noteSpeed: number;
}

export class SettingsUI {
    private container: HTMLElement;
    private modal: HTMLElement | null = null;
    private onSettingsChange: ((settings: Settings) => void) | null = null;
    private currentSettings: Settings;
    private listeningKey: string | null = null;

    constructor(containerId: string) {
        const container = document.getElementById(containerId);
        if (!container) {
            throw new Error(`Container with id "${containerId}" not found`);
        }
        this.container = container;
        this.currentSettings = this.loadSettings();
    }

    /**
     * Set callback for when settings change
     */
    setOnSettingsChange(callback: (settings: Settings) => void): void {
        this.onSettingsChange = callback;
    }

    /**
     * Load settings from localStorage
     */
    private loadSettings(): Settings {
        try {
            const saved = localStorage.getItem('rhythmRepriseSettings');
            if (saved) {
                const parsed = JSON.parse(saved);
                return {
                    volume: parsed.volume ?? 1.0,
                    keybinds: parsed.keybinds ?? {
                        left: 'ArrowLeft',
                        down: 'ArrowDown',
                        up: 'ArrowUp',
                        right: 'ArrowRight'
                    },
                    noteSpeed: parsed.noteSpeed ?? 1.0
                };
            }
        } catch (e) {
            console.warn('Failed to load settings from localStorage', e);
        }
        
        return {
            volume: 1.0,
            keybinds: {
                left: 'ArrowLeft',
                down: 'ArrowDown',
                up: 'ArrowUp',
                right: 'ArrowRight'
            },
            noteSpeed: 1.0
        };
    }

    /**
     * Save settings to localStorage
     */
    private saveSettings(settings: Settings): void {
        try {
            localStorage.setItem('rhythmRepriseSettings', JSON.stringify(settings));
        } catch (e) {
            console.warn('Failed to save settings to localStorage', e);
        }
    }

    /**
     * Get current settings
     */
    getSettings(): Settings {
        return { ...this.currentSettings };
    }

    /**
     * Show settings modal
     */
    show(): void {
        if (this.modal) {
            this.modal.style.display = 'flex';
            return;
        }

        this.modal = document.createElement('div');
        this.modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
            animation: fadeIn 0.3s ease-in;
        `;

        const settingsCard = document.createElement('div');
        settingsCard.style.cssText = `
            background: linear-gradient(135deg, rgba(26, 26, 46, 0.95), rgba(40, 40, 60, 0.95));
            border: 2px solid rgba(102, 126, 234, 0.5);
            border-radius: 20px;
            padding: 40px;
            max-width: 600px;
            width: 90%;
            max-height: 90vh;
            overflow-y: auto;
            color: white;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
        `;

        const title = document.createElement('h2');
        title.textContent = 'Settings';
        title.style.cssText = 'font-size: 36px; margin-bottom: 30px; text-align: center; color: #4ecdc4;';

        // Volume section
        const volumeSection = document.createElement('div');
        volumeSection.style.cssText = 'margin-bottom: 40px;';
        
        const volumeLabel = document.createElement('div');
        volumeLabel.textContent = 'Volume';
        volumeLabel.style.cssText = 'font-size: 20px; margin-bottom: 15px; color: #95e1d3;';

        const volumeContainer = document.createElement('div');
        volumeContainer.style.cssText = 'display: flex; align-items: center; gap: 15px;';

        const volumeSlider = document.createElement('input');
        volumeSlider.type = 'range';
        volumeSlider.min = '0';
        volumeSlider.max = '100';
        volumeSlider.value = String(this.currentSettings.volume * 100);
        volumeSlider.style.cssText = 'flex: 1; height: 8px; background: rgba(255, 255, 255, 0.2); border-radius: 4px; outline: none;';
        volumeSlider.style.accentColor = '#667eea';

        const volumeValue = document.createElement('div');
        volumeValue.textContent = `${Math.round(this.currentSettings.volume * 100)}%`;
        volumeValue.style.cssText = 'min-width: 50px; text-align: right; font-size: 18px;';

        volumeSlider.addEventListener('input', () => {
            const value = parseInt(volumeSlider.value) / 100;
            volumeValue.textContent = `${Math.round(value * 100)}%`;
            this.currentSettings.volume = value;
            this.saveSettings(this.currentSettings);
            if (this.onSettingsChange) {
                this.onSettingsChange(this.currentSettings);
            }
        });

        volumeContainer.appendChild(volumeSlider);
        volumeContainer.appendChild(volumeValue);
        volumeSection.appendChild(volumeLabel);
        volumeSection.appendChild(volumeContainer);

        // Note Speed section
        const noteSpeedSection = document.createElement('div');
        noteSpeedSection.style.cssText = 'margin-bottom: 40px;';
        
        const noteSpeedLabel = document.createElement('div');
        noteSpeedLabel.textContent = 'Note Speed';
        noteSpeedLabel.style.cssText = 'font-size: 20px; margin-bottom: 15px; color: #95e1d3;';

        const noteSpeedContainer = document.createElement('div');
        noteSpeedContainer.style.cssText = 'display: flex; align-items: center; gap: 15px;';

        const noteSpeedSlider = document.createElement('input');
        noteSpeedSlider.type = 'range';
        noteSpeedSlider.min = '0.5';
        noteSpeedSlider.max = '3.0';
        noteSpeedSlider.step = '0.1';
        noteSpeedSlider.value = String(this.currentSettings.noteSpeed);
        noteSpeedSlider.style.cssText = 'flex: 1; height: 8px; background: rgba(255, 255, 255, 0.2); border-radius: 4px; outline: none;';
        noteSpeedSlider.style.accentColor = '#667eea';

        const noteSpeedValue = document.createElement('div');
        noteSpeedValue.textContent = `${this.currentSettings.noteSpeed.toFixed(1)}x`;
        noteSpeedValue.style.cssText = 'min-width: 50px; text-align: right; font-size: 18px;';

        noteSpeedSlider.addEventListener('input', () => {
            const value = parseFloat(noteSpeedSlider.value);
            noteSpeedValue.textContent = `${value.toFixed(1)}x`;
            this.currentSettings.noteSpeed = value;
            this.saveSettings(this.currentSettings);
            if (this.onSettingsChange) {
                this.onSettingsChange(this.currentSettings);
            }
        });

        noteSpeedContainer.appendChild(noteSpeedSlider);
        noteSpeedContainer.appendChild(noteSpeedValue);
        noteSpeedSection.appendChild(noteSpeedLabel);
        noteSpeedSection.appendChild(noteSpeedContainer);

        // Keybinds section
        const keybindsSection = document.createElement('div');
        keybindsSection.style.cssText = 'margin-bottom: 40px;';

        const keybindsLabel = document.createElement('div');
        keybindsLabel.textContent = 'Keybinds';
        keybindsLabel.style.cssText = 'font-size: 20px; margin-bottom: 20px; color: #95e1d3;';

        const keybindsList = document.createElement('div');
        keybindsList.style.cssText = 'display: flex; flex-direction: column; gap: 15px;';

        const laneNames: { [key: string]: string } = {
            left: 'Left Lane',
            down: 'Down Lane',
            up: 'Up Lane',
            right: 'Right Lane'
        };

        const keybindInputs: { [key: string]: HTMLInputElement } = {};
        let listeningKey: string | null = null;

        (['left', 'down', 'up', 'right'] as Array<keyof Keybinds>).forEach(lane => {
            const keybindItem = document.createElement('div');
            keybindItem.style.cssText = 'display: flex; justify-content: space-between; align-items: center; padding: 15px; background: rgba(255, 255, 255, 0.1); border-radius: 10px;';

            const label = document.createElement('div');
            label.textContent = laneNames[lane];
            label.style.cssText = 'font-size: 18px;';

            const keyInput = document.createElement('input');
            keyInput.type = 'text';
            keyInput.value = this.currentSettings.keybinds[lane];
            keyInput.readOnly = true;
            keyInput.style.cssText = `
                padding: 10px 15px;
                background: rgba(0, 0, 0, 0.3);
                border: 2px solid rgba(102, 126, 234, 0.5);
                border-radius: 8px;
                color: white;
                font-size: 16px;
                width: 150px;
                text-align: center;
                cursor: pointer;
                transition: all 0.2s;
            `;

            keybindInputs[lane] = keyInput;

            keyInput.addEventListener('click', () => {
                if (this.listeningKey) {
                    // Cancel previous listening
                    const prevInput = keybindInputs[this.listeningKey];
                    prevInput.style.borderColor = 'rgba(102, 126, 234, 0.5)';
                    prevInput.style.background = 'rgba(0, 0, 0, 0.3)';
                    prevInput.value = this.currentSettings.keybinds[this.listeningKey as keyof Keybinds];
                }
                
                this.listeningKey = lane;
                keyInput.value = 'Press a key...';
                keyInput.style.borderColor = '#667eea';
                keyInput.style.background = 'rgba(102, 126, 234, 0.3)';
            });

            keyInput.addEventListener('keydown', (e) => {
                if (this.listeningKey === lane) {
                    e.preventDefault();
                    e.stopPropagation();
                    
                    const keyCode = e.code;
                    // Check if key is already bound
                    let conflict = false;
                    for (const [otherLane, otherKey] of Object.entries(this.currentSettings.keybinds)) {
                        if (otherLane !== lane && otherKey === keyCode) {
                            conflict = true;
                            break;
                        }
                    }
                    
                    if (!conflict) {
                        this.currentSettings.keybinds[lane] = keyCode;
                        keyInput.value = keyCode;
                        keyInput.style.borderColor = 'rgba(102, 126, 234, 0.5)';
                        keyInput.style.background = 'rgba(0, 0, 0, 0.3)';
                        this.listeningKey = null;
                        this.saveSettings(this.currentSettings);
                        if (this.onSettingsChange) {
                            this.onSettingsChange(this.currentSettings);
                        }
                    } else {
                        keyInput.value = 'Already bound!';
                        setTimeout(() => {
                            if (this.listeningKey === lane) {
                                keyInput.value = 'Press a key...';
                            }
                        }, 1000);
                    }
                }
            });

            keybindItem.appendChild(label);
            keybindItem.appendChild(keyInput);
            keybindsList.appendChild(keybindItem);
        });

        keybindsSection.appendChild(keybindsLabel);
        keybindsSection.appendChild(keybindsList);

        // Close button
        const closeButton = document.createElement('button');
        closeButton.textContent = 'Close';
        closeButton.style.cssText = `
            width: 100%;
            padding: 15px;
            font-size: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border: none;
            border-radius: 10px;
            color: white;
            cursor: pointer;
            font-weight: bold;
            transition: transform 0.2s, box-shadow 0.2s;
        `;
        closeButton.addEventListener('mouseenter', () => {
            closeButton.style.transform = 'scale(1.02)';
            closeButton.style.boxShadow = '0 10px 30px rgba(102, 126, 234, 0.5)';
        });
        closeButton.addEventListener('mouseleave', () => {
            closeButton.style.transform = 'scale(1)';
            closeButton.style.boxShadow = 'none';
        });
        closeButton.addEventListener('click', () => {
            this.hide();
        });

        settingsCard.appendChild(title);
        settingsCard.appendChild(volumeSection);
        settingsCard.appendChild(noteSpeedSection);
        settingsCard.appendChild(keybindsSection);
        settingsCard.appendChild(closeButton);

        this.modal.appendChild(settingsCard);
        document.body.appendChild(this.modal);

        // Close on background click
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.hide();
            }
        });
    }

    /**
     * Hide settings modal
     */
    hide(): void {
        if (this.modal) {
            this.modal.style.display = 'none';
        }
        // Cancel any active key listening
        this.listeningKey = null;
    }
}

