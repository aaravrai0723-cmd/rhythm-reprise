/**
 * Audio Engine - Web Audio API based timing system
 * Provides precise audio playback and timing synchronization
 */
export class AudioEngine {
    constructor() {
        this.audioContext = null;
        this.audioBuffer = null;
        this.sourceNode = null;
        this.gainNode = null;
        this.startTime = 0;
        this.pausedTime = 0;
        this.isPlaying = false;
        this.volume = 1.0;
        // Initialize audio context on first user interaction
    }
    async initialize() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
    }
    async loadAudio(url) {
        await this.initialize();
        if (!this.audioContext) {
            throw new Error('AudioContext not initialized');
        }
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();
        this.audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
    }
    play(offset = 0) {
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
    stop() {
        if (this.sourceNode) {
            try {
                this.sourceNode.stop();
            }
            catch (e) {
                // Already stopped
            }
            this.sourceNode = null;
        }
        this.isPlaying = false;
        this.pausedTime = 0;
    }
    pause() {
        if (this.isPlaying && this.audioContext) {
            this.pausedTime = this.getCurrentTime();
            this.stop();
        }
    }
    resume() {
        if (this.pausedTime > 0 && this.audioBuffer) {
            this.play(this.pausedTime);
        }
    }
    getCurrentTime() {
        if (!this.audioContext || !this.isPlaying) {
            return this.pausedTime;
        }
        return this.audioContext.currentTime - this.startTime; // Return in seconds
    }
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        if (this.gainNode) {
            this.gainNode.gain.value = this.volume;
        }
    }
    getDuration() {
        if (!this.audioBuffer)
            return 0;
        return this.audioBuffer.duration; // Return in seconds
    }
    isAudioPlaying() {
        return this.isPlaying;
    }
}
