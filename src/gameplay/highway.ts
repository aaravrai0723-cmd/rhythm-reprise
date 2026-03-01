/**
 * Highway System - Main gameplay highway with perspective
 */

import { Renderer } from '../engine/renderer.js';
import { NoteManager } from './notes.js';
import { SustainManager } from './sustains.js';
import { ReceptorManager } from './receptors.js';
import { ScoringSystem } from './scoring.js';
import { TimingEngine } from '../engine/timing.js';
import { InputEngine } from '../engine/input.js';

export class Highway {
    private renderer: Renderer;
    private noteManager: NoteManager;
    private sustainManager: SustainManager;
    private receptorManager: ReceptorManager;
    private scoring: ScoringSystem;
    private timing: TimingEngine;
    private input: InputEngine;
    
    private hitY: number;
    private noteSpeed: number;
    private perspective: boolean;
    
    private laneColors: string[];
    private feedbackTexts: Array<{text: string, x: number, y: number, time: number, color: string}> = [];

    constructor(
        renderer: Renderer,
        noteManager: NoteManager,
        sustainManager: SustainManager,
        receptorManager: ReceptorManager,
        scoring: ScoringSystem,
        timing: TimingEngine,
        input: InputEngine,
        hitY: number,
        noteSpeed: number,
        perspective: boolean,
        laneColors: string[] = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#95e1d3']
    ) {
        this.renderer = renderer;
        this.noteManager = noteManager;
        this.sustainManager = sustainManager;
        this.receptorManager = receptorManager;
        this.scoring = scoring;
        this.timing = timing;
        this.input = input;
        this.hitY = hitY;
        this.noteSpeed = noteSpeed;
        this.perspective = perspective;
        this.laneColors = laneColors;
    }

    /**
     * Update highway state
     */
    update(currentTime: number): void {
        // Update receptors
        this.receptorManager.update();

        // Update input states and check for ghost taps
        for (let lane = 0; lane < 4; lane++) {
            if (this.input.isLanePressed(lane)) {
                if (!this.receptorManager.getReceptor(lane).pressed) {
                    this.receptorManager.press(lane);
                    // Check if this press resulted in a hit (only for this specific lane)
                    const hitSuccessful = this.checkHitsForLane(lane, currentTime);
                    // If no hit was registered, penalize ghost tap
                    if (!hitSuccessful) {
                        this.scoring.penalizeGhostTap();
                    }
                }
            } else {
                if (this.receptorManager.getReceptor(lane).pressed) {
                    this.receptorManager.release(lane);
                }
            }
        }

        // Check for missed notes and add to scoring
        const missedNotes = this.noteManager.getAllNotes().filter(n => 
            !n.hit && !n.missed && n.type === 'tap' && currentTime > n.time + 0.6
        );
        missedNotes.forEach(note => {
            if (!note.missed) {
                note.markMissed();
                this.scoring.addHit('miss');
                // Add feedback text for miss
                this.addFeedbackText('miss', note.lanes[0]);
            }
        });
        
        // Check for missed sustain heads
        const missedSustains = this.sustainManager.getAllSustains().filter(s => 
            !s.headHit && !s.released && currentTime > s.startTime + 0.6
        );
        missedSustains.forEach(sustain => {
            if (!sustain.released) {
                sustain.released = true;
                sustain.headRating = 'miss';
                this.scoring.addHit('miss');
                // Add feedback text for miss
                this.addFeedbackText('miss', sustain.requiredLanes[0]);
            }
        });

        // Update sustains
        const pressedLanes = this.input.getPressedLanes();
        this.sustainManager.updateSustains(pressedLanes, currentTime);

        // Score sustains that have ended based on hold duration
        this.updateSustainScoring(currentTime);

        // Update feedback texts
        this.updateFeedbackTexts();
    }

    /**
     * Check for note hits for a specific lane
     * Only hits the closest note for the newly pressed lane
     * Returns true if a note was hit, false otherwise
     */
    private checkHitsForLane(lane: number, currentTime: number): boolean {
        const pressedLanes = this.input.getPressedLanes();
        
        // Get all notes that could potentially be hit
        const hittableNotes = this.noteManager.getHittableNotes(currentTime);
        const visibleNotes = this.noteManager.getVisibleNotes(currentTime);
        const notesToCheck = new Set([...hittableNotes, ...visibleNotes.filter(n => n.canHit() && !n.hit)]);
        
        let closestNote = null;
        let closestDistance = Infinity;
        
        // Find the closest note that uses this lane and hasn't been hit yet
        for (const note of notesToCheck) {
            // Skip if already hit or if this note doesn't use this lane
            if (note.hit || !note.lanes.includes(lane)) continue;
            
            // Check if all required lanes for this note are pressed
            const allLanesPressed = note.lanes.every(l => pressedLanes.includes(l));
            if (!allLanesPressed) continue;
            
            // Calculate distance from hit line (closer to 0 = closer to hit line)
            const timeDiff = Math.abs(note.time - currentTime);
            
            // Check if note is within hit range
            const pixelsPerSecond = (this.hitY / 2) * this.noteSpeed;
            const noteY = this.hitY - (note.time - currentTime) * pixelsPerSecond;
            const receptorY = this.hitY;
            const noteSize = 30;
            const receptorSize = 40;
            const visualOverlap = Math.abs(noteY - receptorY) < (noteSize + receptorSize) / 2;
            
            // Note must be within timing window or visually overlapping
            if (timeDiff <= 0.5 || visualOverlap) {
                // This note is a candidate - check if it's closer than current closest
                if (timeDiff < closestDistance) {
                    closestDistance = timeDiff;
                    closestNote = note;
                }
            }
        }
        
        // Hit the closest note if found
        if (closestNote) {
            const timeDiff = Math.abs(closestNote.time - currentTime);
            const pixelsPerSecond = (this.hitY / 2) * this.noteSpeed;
            const noteY = this.hitY - (closestNote.time - currentTime) * pixelsPerSecond;
            const receptorY = this.hitY;
            const noteSize = 30;
            const receptorSize = 40;
            const visualOverlap = Math.abs(noteY - receptorY) < (noteSize + receptorSize) / 2;
            
            const rating = this.timing.getTimingRating(currentTime, closestNote.time);
            // Don't mark as miss if visually overlapping - convert miss to bad
            if (rating !== 'miss' || visualOverlap) {
                const finalRating = visualOverlap && rating === 'miss' ? 'bad' : rating;
                if (finalRating !== 'miss') {
                    closestNote.markHit(finalRating as 'sick' | 'good' | 'bad', currentTime);
                    this.scoring.addHit(finalRating);
                    
                    // Flash receptors
                    closestNote.lanes.forEach((l: number) => this.receptorManager.flash(l));
                    
                    // Add feedback text
                    this.addFeedbackText(finalRating, closestNote.lanes[0]);
                    return true;
                }
            }
        }
        
        // Check sustain heads for this lane
        const hittableSustains = this.sustainManager.getHittableSustains(currentTime);
        let closestSustain = null;
        let closestSustainDistance = Infinity;
        
        for (const sustain of hittableSustains) {
            // Skip if already hit or if this sustain doesn't use this lane
            if (sustain.headHit || !sustain.requiredLanes.includes(lane)) continue;
            
            // Check if all required lanes for this sustain are pressed
            const allLanesPressed = sustain.requiredLanes.every(l => pressedLanes.includes(l));
            if (!allLanesPressed) continue;
            
            // Calculate distance from hit line
            const timeDiff = Math.abs(sustain.startTime - currentTime);
            
            // Check if sustain is within hit range
            if (timeDiff <= 0.5) {
                // This sustain is a candidate - check if it's closer than current closest
                if (timeDiff < closestSustainDistance) {
                    closestSustainDistance = timeDiff;
                    closestSustain = sustain;
                }
            }
        }
        
        // Hit the closest sustain head if found
        if (closestSustain) {
            const rating = this.timing.getTimingRating(currentTime, closestSustain.startTime);
            if (rating !== 'miss') {
                closestSustain.markHeadHit(rating, currentTime);
                // Don't score immediately - score will be awarded at the end based on hold duration
                // But maintain combo for head hit (increment combo without adding score)
                this.scoring.incrementCombo();
                
                // Flash receptors
                closestSustain.requiredLanes.forEach((l: number) => this.receptorManager.flash(l));
                
                // Add feedback text for head hit
                this.addFeedbackText(rating, closestSustain.requiredLanes[0]);
                return true;
            }
        }
        
        return false;
    }

    /**
     * Update sustain scoring (called from update method)
     */
    private updateSustainScoring(currentTime: number): void {
        // Score sustains that have ended based on hold duration
        const allSustains = this.sustainManager.getAllSustains();
        for (const sustain of allSustains) {
            if (sustain.headHit && !sustain.scored) {
                // Check if sustain has ended (released or past end time)
                // For infinite holds, only score when manually released
                const hasEnded = sustain.released || (!sustain.isInfinite && currentTime >= sustain.endTime + 0.1);
                
                if (hasEnded) {
                    sustain.scored = true;
                    
                    // Calculate score based on how long it was held
                    const holdPercentage = sustain.getHoldPercentage(currentTime);
                    const totalDuration = sustain.isInfinite ? 0 : (sustain.endTime - sustain.startTime);
                    
                    // Base score on head rating
                    const scoreValues = this.scoring.getScoreValues();
                    const baseScore = scoreValues[sustain.headRating || 'bad'];
                    
                    // Multiply by hold percentage (how much of the sustain was held)
                    const holdMultiplier = holdPercentage / 100;
                    let finalScore = Math.floor(baseScore * holdMultiplier);
                    
                    // Add bonus for perfect holds (95%+ held)
                    if (holdPercentage >= 95) {
                        finalScore = baseScore; // Full score for perfect hold
                    } else if (holdPercentage < 50) {
                        finalScore = Math.floor(baseScore * 0.3); // Reduced score for poor hold
                    }
                    
                    // Add the score (with combo multiplier)
                    this.scoring.addScore(finalScore);
                    
                    // Update rating based on hold quality
                    const headRating = sustain.headRating || 'bad';
                    let finalRating: 'sick' | 'good' | 'bad' = headRating === 'miss' ? 'bad' : headRating;
                    if (holdPercentage >= 95) {
                        finalRating = 'sick'; // Perfect hold = sick
                    } else if (holdPercentage >= 70) {
                        finalRating = 'good';
                    } else if (holdPercentage < 50) {
                        finalRating = 'bad';
                    }
                    
                    // Update rating count (combo was already incremented at head hit)
                    // Just add the final rating count
                    this.scoring.addRatingOnly(finalRating);
                    
                    // Add feedback text for the final rating
                    this.addFeedbackText(finalRating, sustain.requiredLanes[0]);
                }
            }
        }
    }

    /**
     * Set note speed (for settings changes)
     */
    setNoteSpeed(noteSpeed: number): void {
        this.noteSpeed = noteSpeed;
    }

    /**
     * Get total number of notes (tap + sustain)
     */
    getTotalNotes(): number {
        const tapNotes = this.noteManager.getTotalNotes();
        const sustainNotes = this.sustainManager.getAllSustains().length;
        return tapNotes + sustainNotes;
    }

    /**
     * Add feedback text
     */
    private addFeedbackText(rating: 'sick' | 'good' | 'bad' | 'miss', lane: number): void {
        const texts = {
            sick: 'SICK!',
            good: 'GOOD',
            bad: 'BAD',
            miss: 'MISS'
        };
        
        const colors = {
            sick: '#00ff00',
            good: '#ffff00',
            bad: '#ff8800',
            miss: '#ff0000'
        };

        const x = this.renderer.getLaneX(lane, this.hitY, this.hitY, false);
        this.feedbackTexts.push({
            text: texts[rating],
            x: x,
            y: this.hitY - 50,
            time: Date.now(),
            color: colors[rating]
        });
    }

    /**
     * Update feedback text animations
     */
    private updateFeedbackTexts(): void {
        const now = Date.now();
        this.feedbackTexts = this.feedbackTexts.filter(feedback => {
            return now - feedback.time < 1000; // Show for 1 second
        });
    }

    /**
     * Render highway
     */
    render(currentTime: number): void {
        this.renderer.clear();
        
        // Draw highway background (always straight, no perspective)
        this.renderer.drawHighway(this.hitY, false, this.laneColors);

        // Calculate note positions
        // noteSpeed is a multiplier, convert to pixels per second
        // Increased speed so notes appear later but move faster
        // Notes will appear ~1.5 seconds ahead instead of 3 seconds
        const pixelsPerSecond = (this.hitY / 1.5) * this.noteSpeed; // pixels per second (faster)

        // Draw sustains - reduced lookAhead so they appear later (1.5 seconds)
        const visibleSustains = this.sustainManager.getVisibleSustains(
            currentTime, 1.5, pixelsPerSecond, this.hitY
        );
        visibleSustains.forEach(sustain => {
            const startY = sustain.getStartY(currentTime, pixelsPerSecond, this.hitY);
            const endY = sustain.getEndY(currentTime, pixelsPerSecond, this.hitY);
            
            // Draw all visible sustains, even if partially off-screen
            // The renderer will handle clipping automatically
            sustain.requiredLanes.forEach(lane => {
                const color = this.laneColors[lane];
                const alpha = sustain.isHeld ? 1.0 : 0.6;
                // Pass isHeld flag so the sustain can be clipped at hit line when held
                this.renderer.drawSustain(lane, startY, endY, this.hitY, color, alpha, sustain.isHeld);
            });
        });

        // Draw tap notes (only if not hit)
        const visibleNotes = this.noteManager.getVisibleNotes(currentTime);
        visibleNotes.forEach(note => {
            // Don't draw notes that are already hit
            if (note.hit) return;
            
            // Calculate Y position: notes start from top (y=0) and scroll down to hitY
            // When note.time > currentTime (future), note should be above hitY (near top)
            // When note.time = currentTime, note should be at hitY
            // Formula: y = hitY - (note.time - currentTime) * speed
            const timeDiff = note.time - currentTime; // Positive when note is in future
            const y = this.hitY - timeDiff * pixelsPerSecond; // Subtract so future notes are above
            
            // Show notes from top of screen (y=0) down to below hit line
            if (y >= -50 && y <= this.hitY + 100) {
                note.lanes.forEach(lane => {
                    const color = this.laneColors[lane];
                    this.renderer.drawNote(lane, y, this.hitY, color, 1.0, 1.0);
                });
            }
        });

        // Draw receptors
        for (let lane = 0; lane < 4; lane++) {
            const receptor = this.receptorManager.getReceptor(lane);
            const color = this.laneColors[lane];
            const scale = receptor.getScale();
            this.renderer.drawReceptor(lane, this.hitY, color, receptor.pressed, scale);
        }

        // Draw feedback texts
        this.feedbackTexts.forEach(feedback => {
            const elapsed = Date.now() - feedback.time;
            const progress = elapsed / 1000;
            const y = feedback.y - progress * 50;
            const alpha = 1.0 - progress;
            const size = 30 + progress * 10;
            
            this.renderer.getContext().save();
            this.renderer.getContext().globalAlpha = alpha;
            this.renderer.drawText(feedback.text, feedback.x, y, size, feedback.color);
            this.renderer.getContext().restore();
        });
    }

    /**
     * Get scoring system
     */
    getScoring(): ScoringSystem {
        return this.scoring;
    }

    /**
     * Get receptor manager
     */
    getReceptorManager(): ReceptorManager {
        return this.receptorManager;
    }
}

