/**
 * Timing Engine - Precise timing calculations for rhythm gameplay
 * Uses seconds-based timing (like Rhythm Plus)
 */
export class TimingEngine {
    constructor(offset = 0) {
        this.offset = 0; // Offset in seconds
        this.timingWindows = {
            sick: 0.1, // ±0.1 seconds (100ms) for sick
            good: 0.18, // ±0.18 seconds (180ms) for good
            bad: 0.3, // ±0.3 seconds (300ms) for bad
            miss: Infinity
        };
        this.offset = offset;
    }
    setOffset(offset) {
        this.offset = offset;
    }
    /**
     * Get timing rating for a hit
     * All times are in seconds
     * Returns: 'sick' | 'good' | 'bad' | 'miss'
     */
    getTimingRating(hitTime, noteTime) {
        const diff = Math.abs(hitTime - noteTime);
        if (diff <= this.timingWindows.sick)
            return 'sick';
        if (diff <= this.timingWindows.good)
            return 'good';
        if (diff <= this.timingWindows.bad)
            return 'bad';
        return 'miss';
    }
    /**
     * Check if a note is within hit window
     */
    isInHitWindow(hitTime, noteTime) {
        const diff = Math.abs(hitTime - noteTime);
        return diff <= this.timingWindows.bad;
    }
    /**
     * Get timing difference in seconds
     */
    getTimingDiff(hitTime, noteTime) {
        return hitTime - noteTime;
    }
    /**
     * Apply chart offset to note time
     */
    applyOffset(noteTime) {
        return noteTime + this.offset;
    }
}
