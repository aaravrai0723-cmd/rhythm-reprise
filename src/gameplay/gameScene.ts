/**
 * Game Scene - Main gameplay scene controller
 */

import { AudioEngine } from '../engine/audio.js';
import { TimingEngine } from '../engine/timing.js';
import { Renderer } from '../engine/renderer.js';
import { InputEngine } from '../engine/input.js';
import { ChartLoader, ChartData, SongMeta } from './chartLoader.js';
import { NoteManager, Note } from './notes.js';
import { SustainManager } from './sustains.js';
import { ReceptorManager } from './receptors.js';
import { ScoringSystem } from './scoring.js';
import { Highway } from './highway.js';

export class GameScene {
    private audio: AudioEngine;
    private timing: TimingEngine;
    private renderer: Renderer;
    private input: InputEngine;
    private highway: Highway | null = null;
    
    private chartData: ChartData | null = null;
    private songMeta: SongMeta | null = null;
    private audioPath: string = '';
    
    private isPlaying: boolean = false;
    private isPaused: boolean = false;
    private gameStartTime: number = 0;
    private animationFrame: number = 0;
    private countdownStartTime: number = 0;
    private countdownDuration: number = 3; // 3 seconds countdown
    private isCountdown: boolean = false;
    
    private config: {
        hitPositionY: number;
        noteSpeed: number;
        highwayPerspective: boolean;
    } | null = null;

    constructor(
        audio: AudioEngine,
        timing: TimingEngine,
        renderer: Renderer,
        input: InputEngine
    ) {
        this.audio = audio;
        this.timing = timing;
        this.renderer = renderer;
        this.input = input;
    }

    /**
     * Load song and prepare for gameplay
     */
    async loadSong(songPath: string, chartData: ChartData, songMeta: SongMeta): Promise<void> {
        this.chartData = chartData;
        this.songMeta = songMeta;
        this.audioPath = songPath;

        // Load audio
        await this.audio.loadAudio(songPath);

        // Setup timing (offset in seconds)
        this.timing.setOffset(chartData.offset || 0);

        // Create note managers
        const tapNotes = chartData.notes.filter(n => n.type === 'tap');
        const holdNotes = chartData.notes.filter(n => n.type === 'hold').map(n => new Note(n));

        const noteManager = new NoteManager(tapNotes);
        const sustainManager = new SustainManager(holdNotes);
        const receptorManager = new ReceptorManager();
        const scoring = new ScoringSystem();

        // Create highway
        // Use config values if available, otherwise defaults
        // Also check settings for note speed
        const hitY = this.config?.hitPositionY || 580;
        let noteSpeed = this.config?.noteSpeed || 1.0;
        // Check if settings have a note speed override
        try {
            const saved = localStorage.getItem('rhythmRepriseSettings');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed.noteSpeed !== undefined) {
                    noteSpeed = parsed.noteSpeed;
                }
            }
        } catch (e) {
            // Ignore errors, use default
        }
        const perspective = false; // Always use straight lanes (no perspective)

        // Get lane colors from meta, or use defaults
        const defaultColors = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#95e1d3'];
        const laneColors = songMeta.laneColors || defaultColors;

        this.highway = new Highway(
            this.renderer,
            noteManager,
            sustainManager,
            receptorManager,
            scoring,
            this.timing,
            this.input,
            hitY,
            noteSpeed,
            perspective,
            laneColors
        );
    }

    /**
     * Start gameplay with countdown
     */
    async start(): Promise<void> {
        if (!this.highway || !this.chartData) {
            throw new Error('Song not loaded');
        }

        this.isPlaying = true;
        this.isPaused = false;
        this.gameStartTime = 0;
        this.isCountdown = true;
        this.countdownStartTime = performance.now() / 1000; // Start countdown in seconds

        // Reset scoring
        this.highway.getScoring().reset();

        // Start game loop (countdown will be handled in the loop)
        this.gameLoop();
    }

    /**
     * Pause gameplay
     */
    pause(): void {
        if (!this.isPlaying) return;
        this.isPaused = true;
        this.audio.pause();
    }

    /**
     * Resume gameplay
     */
    resume(): void {
        if (!this.isPaused) return;
        this.isPaused = false;
        this.audio.resume();
    }

    /**
     * Stop gameplay
     */
    stop(): void {
        this.isPlaying = false;
        this.isPaused = false;
        // Stop audio immediately
        this.audio.stop();
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
    }

    /**
     * Main game loop
     */
    private gameLoop = (): void => {
        if (!this.isPlaying || !this.highway) {
            return;
        }

        if (this.isPaused) {
            this.animationFrame = requestAnimationFrame(this.gameLoop);
            return;
        }

        // Handle countdown
        if (this.isCountdown) {
            const now = performance.now() / 1000; // Current time in seconds
            const elapsed = now - this.countdownStartTime;
            const remaining = this.countdownDuration - elapsed;

            if (remaining <= 0) {
                // Countdown finished, start the game
                this.isCountdown = false;
                const offset = this.chartData?.offset || 0;
                this.audio.play(offset);
                this.gameStartTime = this.audio.getCurrentTime();
            } else {
                // Still in countdown - render countdown
                const countdownNumber = Math.ceil(remaining);
                this.renderer.drawCountdown(countdownNumber);
                this.animationFrame = requestAnimationFrame(this.gameLoop);
                return;
            }
        }

        const currentTime = this.audio.getCurrentTime();
        
        // Update highway
        this.highway.update(currentTime);
        
        // Render highway
        this.highway.render(currentTime);

        // Check if song ended
        const duration = this.audio.getDuration();
        if (currentTime >= duration || !this.audio.isAudioPlaying()) {
            this.stop();
            return;
        }

        this.animationFrame = requestAnimationFrame(this.gameLoop);
    };

    /**
     * Get current game state
     */
    getState(): {
        isPlaying: boolean;
        isPaused: boolean;
        score: number;
        combo: number;
        accuracy: number;
        songMeta: SongMeta | null;
    } {
        const scoring = this.highway?.getScoring();
        return {
            isPlaying: this.isPlaying,
            isPaused: this.isPaused,
            score: scoring?.getScore() || 0,
            combo: scoring?.getCombo() || 0,
            accuracy: scoring?.getAccuracy() || 100,
            songMeta: this.songMeta
        };
    }

    /**
     * Get scoring system
     */
    getScoring(): ScoringSystem | null {
        return this.highway?.getScoring() || null;
    }

    /**
     * Get total number of notes (tap + sustain)
     */
    getTotalNotes(): number {
        return this.highway?.getTotalNotes() || 0;
    }
}

