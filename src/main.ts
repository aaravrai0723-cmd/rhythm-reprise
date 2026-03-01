/**
 * Main Entry Point - Initializes and runs the rhythm game
 */

import { AudioEngine } from './engine/audio.js';
import { TimingEngine } from './engine/timing.js';
import { Renderer } from './engine/renderer.js';
import { InputEngine, Keybinds } from './engine/input.js';
import { GameScene } from './gameplay/gameScene.js';
import { ChartLoader } from './gameplay/chartLoader.js';
import { SongSelectUI } from './ui/songSelect.js';
import { HUD } from './ui/HUD.js';
import { SettingsUI, Settings } from './ui/settings.js';

// Load configuration
let config: {
    keys: Keybinds;
    noteSpeed: number;
    hitPositionY: number;
    highwayPerspective: boolean;
    showDebug: boolean;
};

async function loadConfig(): Promise<void> {
    // Load settings from localStorage first
    let settings: Settings | null = null;
    try {
        const saved = localStorage.getItem('rhythmRepriseSettings');
        if (saved) {
            settings = JSON.parse(saved);
        }
    } catch (e) {
        console.warn('Failed to load settings from localStorage', e);
    }

    try {
        const response = await fetch('/config.json');
        config = await response.json();
        // Override keybinds and volume with saved settings if available
        if (settings) {
            config.keys = settings.keybinds;
        }
    } catch (e) {
        console.warn('Failed to load config.json, using defaults');
        config = {
            keys: settings?.keybinds || {
                left: 'ArrowLeft',
                down: 'ArrowDown',
                up: 'ArrowUp',
                right: 'ArrowRight'
            },
            noteSpeed: 1.0,
            hitPositionY: 580,
            highwayPerspective: true,
            showDebug: false
        };
    }
}

// Initialize game
async function initGame(): Promise<void> {
    await loadConfig();

    // Get canvas
    const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
    if (!canvas) {
        throw new Error('Canvas element not found');
    }

    // Initialize engines
    const audio = new AudioEngine();
    await audio.initialize();
    
    const timing = new TimingEngine();
    const renderer = new Renderer(canvas);
    const input = new InputEngine(config.keys);

    // Initialize UI
    const songSelectUI = new SongSelectUI('songSelect');
    const hud = new HUD('hud');
    hud.hide();
    const settingsUI = new SettingsUI('songSelect');
    
    // Load saved settings and apply volume and note speed
    const savedSettings = settingsUI.getSettings();
    audio.setVolume(savedSettings.volume);
    // Update config with saved note speed
    if (savedSettings.noteSpeed) {
        config.noteSpeed = savedSettings.noteSpeed;
    }
    
    // Setup settings change callback
    settingsUI.setOnSettingsChange((settings) => {
        audio.setVolume(settings.volume);
        input.updateKeybinds(settings.keybinds);
        // Update note speed in config for next song load
        config.noteSpeed = settings.noteSpeed;
        // If game is already loaded, update the highway's note speed
        if ((gameScene as any).highway) {
            (gameScene as any).highway.setNoteSpeed(settings.noteSpeed);
        }
    });
    
    // Setup settings button click
    songSelectUI.setOnSettingsClick(() => {
        settingsUI.show();
    });

    // Initialize game scene
    const gameScene = new GameScene(audio, timing, renderer, input);
    
    // Set config (use note speed from settings if available)
    (gameScene as any).config = {
        hitPositionY: config.hitPositionY,
        noteSpeed: savedSettings.noteSpeed || config.noteSpeed,
        highwayPerspective: config.highwayPerspective
    };

    // Setup song selection
    songSelectUI.setOnSongSelected(async (songPath) => {
        try {
            // Extract song folder from path
            const songFolder = songPath.split('/').slice(0, -1).join('/');
            
            // Load chart and meta
            const chartData = await ChartLoader.loadChart(`${songFolder}/chart.json`);
            const songMeta = await ChartLoader.loadMeta(`${songFolder}/meta.json`);

            // Validate chart
            if (!ChartLoader.validateChart(chartData)) {
                throw new Error('Invalid chart data');
            }

            // Hide song select, show HUD
            songSelectUI.hide();
            hud.show();

            // Load and start game
            await gameScene.loadSong(songPath, chartData, songMeta);
            await gameScene.start();

            // Update HUD loop
            let hudUpdateInterval: number;
            const startHUDUpdate = () => {
                hudUpdateInterval = window.setInterval(() => {
                    const scoring = gameScene.getScoring();
                    if (scoring) {
                        hud.update(scoring);
                    }
                    
                    const state = gameScene.getState();
                    if (!state.isPlaying) {
                        // Game ended, show results
                        clearInterval(hudUpdateInterval);
                        // Ensure audio is completely stopped
                        // Small delay to ensure audio stops before showing score screen
                        setTimeout(() => {
                            // Get final scoring data
            const finalScoring = gameScene.getScoring();
                if (finalScoring) {
                    const totalNotes = gameScene.getTotalNotes();
                    showScoreScreen(state, finalScoring, totalNotes);
                }
                        }, 100);
                    }
                }, 16); // ~60fps
            };
            startHUDUpdate();

        } catch (e) {
            console.error('Failed to load song:', e);
            alert(`Failed to load song: ${e}`);
        }
    });

    // Load songs
    await songSelectUI.loadSongs();
    songSelectUI.show();

    // Handle window resize
    window.addEventListener('resize', () => {
        const width = window.innerWidth;
        const height = window.innerHeight;
        renderer.resize(width, height);
    });

    // Initial resize (this will initialize highway width)
    renderer.resize(window.innerWidth, window.innerHeight);
}

// Show score screen after song ends
function showScoreScreen(state: any, scoring: any, totalNotes: number = 0): void {
    // Hide HUD
    const hudElement = document.getElementById('hud');
    if (hudElement) {
        hudElement.style.display = 'none';
    }
    
    // Ensure all audio is stopped - get the gameScene and stop audio
    // This is a safety measure to ensure no audio plays during score screen

    const scoreDiv = document.createElement('div');
    scoreDiv.id = 'scoreScreen';
    scoreDiv.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(26, 26, 46, 0.98);
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        color: white;
        font-family: Arial, sans-serif;
        animation: fadeIn 0.5s ease-in;
    `;

    // Add fade-in animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
    `;
    document.head.appendChild(style);

    const title = document.createElement('h1');
    title.textContent = 'Song Complete!';
    title.style.cssText = 'font-size: 56px; margin-bottom: 40px; text-shadow: 0 0 20px rgba(102, 126, 234, 0.5);';

    // Score section
    const scoreSection = document.createElement('div');
    scoreSection.style.cssText = 'text-align: center; margin-bottom: 40px;';
    
    const scoreLabel = document.createElement('div');
    scoreLabel.textContent = 'Final Score';
    scoreLabel.style.cssText = 'font-size: 24px; opacity: 0.8; margin-bottom: 10px;';
    
    const scoreValue = document.createElement('div');
    scoreValue.textContent = state.score.toLocaleString();
    scoreValue.style.cssText = 'font-size: 64px; font-weight: bold; color: #4ecdc4; text-shadow: 0 0 30px rgba(78, 205, 196, 0.5); margin-bottom: 20px;';

    // Calculate grade based on new harsher system
    // Grade is based on score ratio: (your score) / (score with 100% goods) * 100
    // 100% goods = 100% grade percentage
    // S: >100%, A: 96-100%, B: 86-95%, C: 71-85%, D: 61-70%, F: ≤60%
    const gradePercent = scoring.getGradePercentage(totalNotes);
    
    let letterGrade: string;
    let gradeColor: string;
    
    // New grading system based on score ratio
    if (gradePercent > 100) {
        letterGrade = 'S';
        gradeColor = '#ffd700'; // Gold
    } else if (gradePercent >= 96) {
        letterGrade = 'A';
        gradeColor = '#00ff00'; // Green
    } else if (gradePercent >= 86) {
        letterGrade = 'B';
        gradeColor = '#4ecdc4'; // Cyan
    } else if (gradePercent >= 71) {
        letterGrade = 'C';
        gradeColor = '#ffe66d'; // Yellow
    } else if (gradePercent >= 61) {
        letterGrade = 'D';
        gradeColor = '#ff8800'; // Orange
    } else {
        letterGrade = 'F';
        gradeColor = '#ff0000'; // Red
    }

    // Grade display
    const gradeSection = document.createElement('div');
    gradeSection.style.cssText = 'text-align: center; margin-bottom: 30px;';
    
    const gradeLabel = document.createElement('div');
    gradeLabel.textContent = 'Grade';
    gradeLabel.style.cssText = 'font-size: 20px; opacity: 0.8; margin-bottom: 10px;';
    
    const gradeValue = document.createElement('div');
    gradeValue.textContent = letterGrade;
    gradeValue.style.cssText = `font-size: 120px; font-weight: bold; color: ${gradeColor}; text-shadow: 0 0 40px ${gradeColor}80; margin-bottom: 10px; line-height: 1;`;
    
    gradeSection.appendChild(gradeLabel);
    gradeSection.appendChild(gradeValue);

    // Stats grid - centered and positioned under grade
    const statsGrid = document.createElement('div');
    statsGrid.style.cssText = 'display: grid; grid-template-columns: repeat(2, 1fr); gap: 30px; margin-bottom: 40px; min-width: 500px; justify-items: center; margin-left: auto; margin-right: auto;';

    const maxCombo = document.createElement('div');
    maxCombo.innerHTML = '<div style="font-size: 18px; opacity: 0.8; margin-bottom: 5px;">Max Combo</div><div style="font-size: 36px; font-weight: bold; color: #ffe66d;">' + scoring.getMaxCombo() + '</div>';
    
    const accuracy = document.createElement('div');
    accuracy.innerHTML = '<div style="font-size: 18px; opacity: 0.8; margin-bottom: 5px;">Accuracy</div><div style="font-size: 36px; font-weight: bold; color: #95e1d3;">' + state.accuracy + '%</div>';

    const totalNotesDiv = document.createElement('div');
    const ratings = scoring.getRatings();
    const total = Array.from(ratings.values()).reduce((a, b) => (a as number) + (b as number), 0) as number;
    totalNotesDiv.innerHTML = '<div style="font-size: 18px; opacity: 0.8; margin-bottom: 5px;">Total Notes</div><div style="font-size: 36px; font-weight: bold;">' + total + '</div>';

    const perfect = document.createElement('div');
    const sickCount = ratings.get('sick') || 0;
    perfect.innerHTML = '<div style="font-size: 18px; opacity: 0.8; margin-bottom: 5px;">SICK Hits</div><div style="font-size: 36px; font-weight: bold; color: #00ff00;">' + sickCount + '</div>';

    statsGrid.appendChild(maxCombo);
    statsGrid.appendChild(accuracy);
    statsGrid.appendChild(totalNotesDiv);
    statsGrid.appendChild(perfect);

    // Rating breakdown
    const breakdownTitle = document.createElement('div');
    breakdownTitle.textContent = 'Rating Breakdown';
    breakdownTitle.style.cssText = 'font-size: 24px; margin-bottom: 20px; opacity: 0.9;';

    const breakdown = document.createElement('div');
    breakdown.style.cssText = 'display: flex; gap: 30px; margin-bottom: 40px;';

    const ratingColors: { [key: string]: string } = {
        'sick': '#00ff00',
        'good': '#ffff00',
        'bad': '#ff8800',
        'miss': '#ff0000'
    };

    ['sick', 'good', 'bad', 'miss'].forEach(rating => {
        const count = ratings.get(rating) || 0;
        const ratingDiv = document.createElement('div');
        ratingDiv.style.cssText = 'text-align: center;';
        ratingDiv.innerHTML = `
            <div style="font-size: 20px; font-weight: bold; color: ${ratingColors[rating]}; margin-bottom: 5px;">${rating.toUpperCase()}</div>
            <div style="font-size: 32px;">${count}</div>
        `;
        breakdown.appendChild(ratingDiv);
    });

    // Buttons
    const buttonContainer = document.createElement('div');
    buttonContainer.style.cssText = 'display: flex; gap: 20px;';

    const backButton = document.createElement('button');
    backButton.textContent = 'Back to Song Select';
    backButton.style.cssText = `
        padding: 15px 40px;
        font-size: 24px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;
        border-radius: 10px;
        color: white;
        cursor: pointer;
        font-weight: bold;
        transition: transform 0.2s, box-shadow 0.2s;
    `;
    backButton.addEventListener('mouseenter', () => {
        backButton.style.transform = 'scale(1.05)';
        backButton.style.boxShadow = '0 10px 30px rgba(102, 126, 234, 0.5)';
    });
    backButton.addEventListener('mouseleave', () => {
        backButton.style.transform = 'scale(1)';
        backButton.style.boxShadow = 'none';
    });
    backButton.addEventListener('click', () => {
        document.body.removeChild(scoreDiv);
        location.reload();
    });

    scoreSection.appendChild(scoreLabel);
    scoreSection.appendChild(scoreValue);
    
    scoreDiv.appendChild(title);
    scoreDiv.appendChild(scoreSection);
    scoreDiv.appendChild(gradeSection);
    scoreDiv.appendChild(statsGrid);
    scoreDiv.appendChild(breakdownTitle);
    scoreDiv.appendChild(breakdown);
    scoreDiv.appendChild(buttonContainer);
    buttonContainer.appendChild(backButton);

    document.body.appendChild(scoreDiv);
}

// Start game when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
} else {
    initGame();
}

