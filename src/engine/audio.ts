/**
 * Audio Engine - Web Audio API based timing system
 * Provides precise audio playback and timing synchronization
 */

export class AudioEngine {
    private audioContext: AudioContext | null = null;
    private audioBuffer: AudioBuffer | null = null;
    private sourceNode: AudioBufferSourceNode | null = null;
    private gainNode: GainNode | null = null;
    private startTime: number = 0;
    private pausedTime: number = 0;
    private isPlaying: boolean = false;
    private volume: number = 1.0;

    constructor() {
        // Initialize audio context on first user interaction
    }

    async initialize(): Promise<void> {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
    }

    async loadAudio(url: string): Promise<void> {
        await this.initialize();
        
        if (!this.audioContext) {
            throw new Error('AudioContext not initialized');
        }

        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        this.audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
    }

    play(offset: number = 0): void {
        if (!this.audioContext || !this.audioBuffer) {
            throw new Error('Audio not loaded');
        }

        this.stop();

        this.sourceNode = this.audioContext.createBufferSource();
        this.gainNode = this.audioContext.createGain();
        
        // Apply stored volume
        this.gainNode.gain.value = this.volume;
        
        this.sourceNode.buffer = this.audioBuffer;
        this.sourceNode.connect(this.gainNode);
        this.gainNode.connect(this.audioContext.destination);

        this.startTime = this.audioContext.currentTime - offset; // offset is in seconds
        this.sourceNode.start(0, offset);
        this.isPlaying = true;
    }

    stop(): void {
        if (this.sourceNode) {
            try {
                this.sourceNode.stop();
            } catch (e) {
                // Already stopped
            }
            this.sourceNode = null;
        }
        this.isPlaying = false;
        this.pausedTime = 0;
    }

    pause(): void {
        if (this.isPlaying && this.audioContext) {
            this.pausedTime = this.getCurrentTime();
            this.stop();
        }
    }

    resume(): void {
        if (this.pausedTime > 0 && this.audioBuffer) {
            this.play(this.pausedTime);
        }
    }

    getCurrentTime(): number {
        if (!this.audioContext || !this.isPlaying) {
            return this.pausedTime;
        }
        return this.audioContext.currentTime - this.startTime; // Return in seconds
    }

    setVolume(volume: number): void {
        this.volume = Math.max(0, Math.min(1, volume));
        if (this.gainNode) {
            this.gainNode.gain.value = this.volume;
        }
    }

    getDuration(): number {
        if (!this.audioBuffer) return 0;
        return this.audioBuffer.duration; // Return in seconds
    }

    isAudioPlaying(): boolean {
        return this.isPlaying;
    }
}

