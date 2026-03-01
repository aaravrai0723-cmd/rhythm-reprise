/**
 * Timing Engine - Precise timing calculations for rhythm gameplay
 * Uses seconds-based timing (like Rhythm Plus)
 */

export interface TimingWindow {
    sick: number;  // ±0.1 seconds
    good: number;  // ±0.18 seconds
    bad: number;   // ±0.3 seconds
    miss: number;  // >0.3 seconds
}

export class TimingEngine {
    private offset: number = 0; // Offset in seconds
    private timingWindows: TimingWindow = {
        sick: 0.1,   // ±0.1 seconds (100ms) for sick
        good: 0.18,  // ±0.18 seconds (180ms) for good
        bad: 0.3,    // ±0.3 seconds (300ms) for bad
        miss: Infinity
    };

    constructor(offset: number = 0) {
        this.offset = offset;
    }

    setOffset(offset: number): void {
        this.offset = offset;
    }

    /**
     * Get timing rating for a hit
     * All times are in seconds
     * Returns: 'sick' | 'good' | 'bad' | 'miss'
     */
    getTimingRating(hitTime: number, noteTime: number): 'sick' | 'good' | 'bad' | 'miss' {
        const diff = Math.abs(hitTime - noteTime);
        
        if (diff <= this.timingWindows.sick) return 'sick';
        if (diff <= this.timingWindows.good) return 'good';
        if (diff <= this.timingWindows.bad) return 'bad';
        return 'miss';
    }

    /**
     * Check if a note is within hit window
     */
    isInHitWindow(hitTime: number, noteTime: number): boolean {
        const diff = Math.abs(hitTime - noteTime);
        return diff <= this.timingWindows.bad;
    }

    /**
     * Get timing difference in seconds
     */
    getTimingDiff(hitTime: number, noteTime: number): number {
        return hitTime - noteTime;
    }

    /**
     * Apply chart offset to note time
     */
    applyOffset(noteTime: number): number {
        return noteTime + this.offset;
    }
}

