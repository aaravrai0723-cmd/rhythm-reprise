/**
 * Sustain/Hold Note System - Handles hold notes with head, body, and tail
 */

import { Note } from './notes.js';

export class SustainNote {
    public note: Note;
    public startTime: number;
    public endTime: number;
    public headHit: boolean = false;
    public isHeld: boolean = false;
    public released: boolean = false;
    public headRating: 'sick' | 'good' | 'bad' | 'miss' | null = null;
    public headHitTime: number = 0;
    public requiredLanes: number[];
    public tickCount: number = 0;
    public lastTickTime: number = 0;
    public holdStartTime: number = 0; // When the hold actually started
    public totalHoldDuration: number = 0; // Total time held
    public scored: boolean = false; // Whether score has been awarded

    public isInfinite: boolean = false;

    constructor(note: Note) {
        this.note = note;
        this.startTime = note.time;
        // If endTime is not provided or is Infinity, treat as infinite hold
        if (note.endTime === undefined || note.endTime === null || note.endTime === Infinity) {
            this.endTime = Number.MAX_SAFE_INTEGER;
            this.isInfinite = true;
        } else {
            this.endTime = note.endTime;
            this.isInfinite = false;
        }
        this.requiredLanes = note.lanes;
    }

    /**
     * Check if sustain head can be hit
     * More forgiving window - increased for easier gameplay
     */
    canHitHead(currentTime: number, window: number = 0.5): boolean {
        if (this.headHit || this.released) return false;
        return Math.abs(this.startTime - currentTime) <= window;
    }

    /**
     * Check if sustain is currently active (head hit, not ended)
     */
    isActive(currentTime: number): boolean {
        // Active if head is hit and not released, and we're within the sustain time range
        // Also consider it active if we're slightly past the end but still being held
        // For infinite holds, always active if head is hit and not released
        if (this.isInfinite) {
            return this.headHit && !this.released && currentTime >= this.startTime;
        }
        return this.headHit && 
               !this.released && 
               currentTime >= this.startTime && 
               (currentTime <= this.endTime + 0.2 || this.isHeld);
    }

    /**
     * Check if sustain should be held (all required lanes pressed)
     */
    shouldBeHeld(pressedLanes: number[]): boolean {
        return this.requiredLanes.every(lane => pressedLanes.includes(lane));
    }

    /**
     * Mark head as hit
     */
    markHeadHit(rating: 'sick' | 'good' | 'bad', hitTime: number): void {
        this.headHit = true;
        this.headRating = rating;
        this.headHitTime = hitTime;
        this.isHeld = true;
        this.lastTickTime = hitTime;
        this.holdStartTime = hitTime; // Track when hold started
        this.totalHoldDuration = 0;
        this.scored = false; // Score will be awarded at the end
    }

    /**
     * Update sustain hold state
     */
    updateHold(pressedLanes: number[], currentTime: number): void {
        if (!this.headHit) return;

        const allLanesPressed = this.shouldBeHeld(pressedLanes);
        
        if (!allLanesPressed && this.isHeld) {
            // Released early
            this.released = true;
            this.isHeld = false;
        } else if (allLanesPressed && !this.isHeld && !this.released) {
            // Re-pressed
            this.isHeld = true;
            this.holdStartTime = currentTime; // Reset hold start time
        }

        // Track total hold duration
        if (this.isHeld) {
            this.totalHoldDuration = currentTime - this.holdStartTime;
        }

        // Check if sustain ended naturally - but don't mark as released until well past end
        // Skip this check for infinite holds - they only end when manually released
        if (!this.isInfinite && currentTime >= this.endTime + 0.1 && this.isHeld) {
            this.released = true;
            this.isHeld = false;
        }

        // Generate sustain ticks (every 0.1 seconds)
        if (this.isHeld && currentTime - this.lastTickTime >= 0.1) {
            this.tickCount++;
            this.lastTickTime = currentTime;
        }
    }

    /**
     * Get the percentage of the sustain that was held
     */
    getHoldPercentage(currentTime: number): number {
        if (!this.headHit) return 0;
        
        // For infinite holds, return 100% if still holding, otherwise based on minimum duration
        if (this.isInfinite) {
            if (this.isHeld) {
                // Still holding - give full score if held for at least 0.5 seconds
                const minDuration = 0.5;
                if (this.totalHoldDuration >= minDuration) {
                    return 100;
                } else {
                    return Math.min(100, (this.totalHoldDuration / minDuration) * 100);
                }
            } else if (this.released) {
                // Released - score based on how long it was held (minimum 0.5 seconds for full score)
                const minDuration = 0.5;
                if (this.totalHoldDuration >= minDuration) {
                    return 100;
                } else {
                    return Math.min(100, (this.totalHoldDuration / minDuration) * 100);
                }
            }
            return 0;
        }
        
        const totalDuration = this.endTime - this.startTime;
        if (totalDuration <= 0) return 0;
        
        // If still holding, use current time; otherwise use end time
        const holdEndTime = this.isHeld ? currentTime : (this.released ? this.holdStartTime + this.totalHoldDuration : this.endTime);
        const actualHoldDuration = Math.min(holdEndTime - this.startTime, totalDuration);
        
        return Math.min(100, Math.max(0, (actualHoldDuration / totalDuration) * 100));
    }

    /**
     * Get current Y position for rendering
     * noteSpeed is in pixels per second
     * Notes start from top (y=0) and scroll down to hitY
     */
    getStartY(currentTime: number, noteSpeed: number, hitY: number): number {
        const timeDiff = this.startTime - currentTime; // Positive when in future
        return hitY - timeDiff * noteSpeed; // Subtract so future notes are above
    }

    getEndY(currentTime: number, noteSpeed: number, hitY: number): number {
        // For infinite holds, if being held, extend to bottom of screen (or beyond)
        // Otherwise, use a very large Y value to extend off-screen
        if (this.isInfinite) {
            if (this.isHeld && currentTime >= this.startTime) {
                // Being held - extend to bottom of screen and beyond
                return hitY + 1000; // Extend well below the hit line
            } else {
                // Not yet hit or released - calculate based on a very large endTime
                const timeDiff = this.endTime - currentTime; // Will be very large
                return hitY - timeDiff * noteSpeed;
            }
        }
        const timeDiff = this.endTime - currentTime; // Positive when in future
        return hitY - timeDiff * noteSpeed; // Subtract so future notes are above
    }
}

export class SustainManager {
    private sustains: SustainNote[] = [];

    constructor(holdNotes: Note[]) {
        this.sustains = holdNotes.map(note => new SustainNote(note));
    }

    /**
     * Get sustains that should be visible
     * Always show sustains based on screen position, not time constraints
     */
    getVisibleSustains(currentTime: number, lookAhead: number = 1.5, noteSpeed: number, hitY: number): SustainNote[] {
        return this.sustains.filter(sustain => {
            // Always show sustains that are currently active (being held)
            if (sustain.isActive(currentTime) || sustain.isHeld) {
                return true;
            }
            
            // Calculate Y positions to check if sustain would be visible on screen
            const startY = sustain.getStartY(currentTime, noteSpeed, hitY);
            const endY = sustain.getEndY(currentTime, noteSpeed, hitY);
            
            // Show sustains if ANY part might be visible (even if partially off-screen)
            // Use generous bounds to ensure sustains appear early
            const screenTop = -500; // Allow extra space above screen so sustains appear early
            const screenBottom = hitY + 500; // Allow extra space below screen
            
            // Show sustain if head (startY) is visible, or if tail (endY) is visible
            // Head is at startY, tail is at endY (tail is above head when sustain first appears)
            const minY = Math.min(startY, endY); // Top of sustain (smallest Y = highest on screen)
            const maxY = Math.max(startY, endY); // Bottom of sustain (largest Y = lowest on screen)
            
            // Always show if any part of the sustain is within screen bounds
            // This ensures sustains appear as soon as they're on screen or about to be on screen
            const isOnScreen = (minY <= screenBottom && maxY >= screenTop);
            
            // Also show if head is approaching screen (within extended lookahead)
            const timeUntilStart = sustain.startTime - currentTime;
            const isApproaching = timeUntilStart > 0 && timeUntilStart <= lookAhead * 3; // lookAhead is in seconds
            
            return isOnScreen || isApproaching;
        });
    }

    /**
     * Get sustains with hittable heads
     * More forgiving window - increased for easier gameplay
     */
    getHittableSustains(currentTime: number, window: number = 0.5): SustainNote[] {
        return this.sustains.filter(sustain => sustain.canHitHead(currentTime, window));
    }

    /**
     * Get active sustains (currently being held)
     */
    getActiveSustains(currentTime: number): SustainNote[] {
        return this.sustains.filter(sustain => sustain.isActive(currentTime));
    }

    /**
     * Update all sustains
     */
    updateSustains(pressedLanes: number[], currentTime: number): void {
        this.sustains.forEach(sustain => {
            sustain.updateHold(pressedLanes, currentTime);
        });
    }

    /**
     * Check for missed sustain heads
     * More forgiving - increased miss window for easier gameplay
     */
    checkMissedSustains(currentTime: number, missWindow: number = 0.6): void {
        this.sustains.forEach(sustain => {
            if (!sustain.headHit && !sustain.released) {
                if (currentTime > sustain.startTime + missWindow) {
                    sustain.released = true;
                    sustain.headRating = 'miss';
                }
            }
        });
    }

    getAllSustains(): SustainNote[] {
        return this.sustains;
    }
}

