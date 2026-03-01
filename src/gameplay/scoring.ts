/**
 * Scoring System - FNF-style scoring with combo multipliers
 */

export type Rating = 'sick' | 'good' | 'bad' | 'miss';

export interface ScoreValues {
    sick: number;
    good: number;
    bad: number;
    miss: number;
}

export class ScoringSystem {
    private score: number = 0;
    private combo: number = 0;
    private maxCombo: number = 0;
    private ratings: Map<Rating, number> = new Map();
    private scoreValues: ScoreValues = {
        sick: 350,
        good: 200,
        bad: 50,
        miss: 0
    };

    constructor() {
        this.ratings.set('sick', 0);
        this.ratings.set('good', 0);
        this.ratings.set('bad', 0);
        this.ratings.set('miss', 0);
    }

    /**
     * Add score for a hit
     */
    addHit(rating: Rating): void {
        this.ratings.set(rating, (this.ratings.get(rating) || 0) + 1);

        if (rating === 'miss') {
            // Misses break combo but don't subtract points
            this.combo = 0;
        } else {
            // Increment combo and add score
            this.combo++;
            this.maxCombo = Math.max(this.maxCombo, this.combo);
            
            // Calculate score with combo multiplier
            const baseScore = this.scoreValues[rating];
            const comboMultiplier = 1.0 + (Math.floor(this.combo / 10) * 0.1);
            const finalScore = Math.floor(baseScore * comboMultiplier);
            
            this.score += finalScore;
        }
    }

    /**
     * Add score for sustain tick
     */
    addSustainTick(): void {
        const tickScore = 10;
        const comboMultiplier = 1.0 + (Math.floor(this.combo / 10) * 0.1);
        this.score += Math.floor(tickScore * comboMultiplier);
    }

    /**
     * Add score directly (for sustain end scoring)
     * Note: Combo multiplier is already applied, so don't apply it again
     */
    addScore(score: number, applyCombo: boolean = true): void {
        if (applyCombo) {
            const comboMultiplier = 1.0 + (Math.floor(this.combo / 10) * 0.1);
            this.score += Math.floor(score * comboMultiplier);
        } else {
            this.score += score;
        }
    }

    /**
     * Get score values for calculations
     */
    getScoreValues(): ScoreValues {
        return this.scoreValues;
    }

    /**
     * Break combo (on miss)
     */
    breakCombo(): void {
        this.combo = 0;
    }

    /**
     * Increment combo without adding score (for sustain head hits)
     */
    incrementCombo(): void {
        this.combo++;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
    }

    /**
     * Add rating count without affecting combo or score (for sustain end ratings)
     */
    addRatingOnly(rating: Rating): void {
        this.ratings.set(rating, (this.ratings.get(rating) || 0) + 1);
    }

    /**
     * Get current score
     */
    getScore(): number {
        return this.score;
    }

    /**
     * Get current combo
     */
    getCombo(): number {
        return this.combo;
    }

    /**
     * Get max combo
     */
    getMaxCombo(): number {
        return this.maxCombo;
    }

    /**
     * Get rating counts
     */
    getRatings(): Map<Rating, number> {
        return new Map(this.ratings);
    }

    /**
     * Calculate baseline score (if all notes were "good")
     * This represents an A grade - all notes hit at "good" rating
     * SICK hits are bonus points above this baseline
     */
    calculateBaselineScore(totalNotes: number): number {
        // Baseline = perfect score if all notes were "good" with combo multipliers
        // This is the threshold for an A grade
        const goodScore = this.scoreValues.good;
        let totalBaselineScore = 0;
        
        // Calculate what the score would be if all notes were "good"
        // Combo multiplier increases every 10 notes: 1.0, 1.1, 1.2, 1.3, etc.
        for (let i = 1; i <= totalNotes; i++) {
            const comboMultiplier = 1.0 + (Math.floor(i / 10) * 0.1);
            totalBaselineScore += Math.floor(goodScore * comboMultiplier);
        }
        
        // This is the baseline for A grade - all notes at "good" level
        // SICK hits (350 base vs 200 base for good) will push score above this = S grade
        return totalBaselineScore;
    }

    /**
     * Calculate baseline score for 100% goods
     * This is the 100% grade baseline - all notes hit as "good"
     * Uses a constant 2.0x multiplier for all notes
     */
    calculateBaselineScore100Good(totalNotes: number): number {
        const goodScore = this.scoreValues.good;
        const constantMultiplier = 2.0;
        
        // Calculate score if all notes were "good" with constant 2.0x multiplier
        const scorePerNote = Math.floor(goodScore * constantMultiplier);
        const totalBaselineScore = scorePerNote * totalNotes;
        
        return totalBaselineScore;
    }

    /**
     * Get accuracy percentage
     * Accuracy = percentage of hits vs misses (hits / total * 100)
     */
    getAccuracy(): number {
        const total = this.ratings.get('sick')! + 
                     this.ratings.get('good')! + 
                     this.ratings.get('bad')! + 
                     this.ratings.get('miss')!;
        
        if (total === 0) return 100;
        
        const hits = this.ratings.get('sick')! + 
                    this.ratings.get('good')! + 
                    this.ratings.get('bad')!;
        
        return Math.round((hits / total) * 100);
    }

    /**
     * Get grade percentage based on score ratio
     * Grade = (your score) / (score with 100% goods) * 100
     * This is used for determining letter grade
     * 100% goods = 100% grade percentage
     * More sicks = >100% (S grade), fewer goods or bads/misses = <100%
     */
    getGradePercentage(totalNotes: number): number {
        if (totalNotes === 0) return 100;
        
        const baselineScore = this.calculateBaselineScore100Good(totalNotes);
        if (baselineScore === 0) return 100;
        
        const currentScore = this.score;
        const gradePercent = (currentScore / baselineScore) * 100;
        
        return Math.round(gradePercent * 100) / 100; // Round to 2 decimal places
    }

    /**
     * Penalize for hitting receptor without hitting a note (ghost tap)
     */
    penalizeGhostTap(): void {
        // Reduce score for ghost taps
        const penalty = 25;
        this.score = Math.max(0, this.score - penalty);
        // Combo is not broken (no combo break penalty)
    }

    /**
     * Reset scoring
     */
    reset(): void {
        this.score = 0;
        this.combo = 0;
        this.maxCombo = 0;
        this.ratings.set('sick', 0);
        this.ratings.set('good', 0);
        this.ratings.set('bad', 0);
        this.ratings.set('miss', 0);
    }
}

