/**
 * Note System - Handles tap notes and chords
 */

export interface NoteData {
    time: number;
    lanes: number[];
    type: 'tap' | 'hold';
    endTime?: number;
}

export class Note {
    public time: number;
    public lanes: number[];
    public type: 'tap' | 'hold';
    public endTime?: number;
    public hit: boolean = false;
    public missed: boolean = false;
    public rating: 'sick' | 'good' | 'bad' | 'miss' | null = null;
    public hitTime: number = 0;

    constructor(data: NoteData) {
        this.time = data.time;
        this.lanes = data.lanes;
        this.type = data.type;
        this.endTime = data.endTime;
    }

    /**
     * Check if this is a chord (multiple lanes)
     */
    isChord(): boolean {
        return this.lanes.length > 1;
    }

    /**
     * Check if note can be hit (not already hit/missed)
     */
    canHit(): boolean {
        return !this.hit && !this.missed;
    }

    /**
     * Mark note as hit with rating
     */
    markHit(rating: 'sick' | 'good' | 'bad', hitTime: number): void {
        this.hit = true;
        this.rating = rating;
        this.hitTime = hitTime;
    }

    /**
     * Mark note as missed
     */
    markMissed(): void {
        this.missed = true;
        this.rating = 'miss';
    }
}

export class NoteManager {
    private notes: Note[] = [];
    private currentIndex: number = 0;

    constructor(notesData: NoteData[]) {
        this.notes = notesData.map(data => new Note(data));
        this.notes.sort((a, b) => a.time - b.time);
    }

    /**
     * Get notes that should be visible at current time
     */
    getVisibleNotes(currentTime: number, lookAhead: number = 1.5): Note[] {
        return this.notes.filter(note => {
            // Show notes from lookAhead seconds ahead down to 0.5 seconds past
            // Reduced lookAhead so notes appear later
            return note.time <= currentTime + lookAhead && 
                   note.time >= currentTime - 0.5 &&
                   !note.hit && !note.missed;
        });
    }

    /**
     * Get notes that should be hit-checked
     * More forgiving window - increased for easier gameplay
     */
    getHittableNotes(currentTime: number, window: number = 0.5): Note[] {
        return this.notes.filter(note => {
            if (!note.canHit()) return false;
            if (note.type === 'hold') return false; // Handled separately
            return Math.abs(note.time - currentTime) <= window;
        });
    }

    /**
     * Get all notes
     */
    getAllNotes(): Note[] {
        return this.notes;
    }

    /**
     * Mark notes as missed if they've passed the hit window
     * More forgiving - increased miss window for easier gameplay
     */
    checkMissedNotes(currentTime: number, missWindow: number = 0.6): void {
        this.notes.forEach(note => {
            if (!note.canHit()) return;
            if (note.type === 'hold') return; // Handled separately
            if (currentTime > note.time + missWindow) {
                note.markMissed();
            }
        });
    }

    /**
     * Get total note count
     */
    getTotalNotes(): number {
        return this.notes.length;
    }

    /**
     * Get hit notes count
     */
    getHitNotes(): number {
        return this.notes.filter(n => n.hit).length;
    }

    /**
     * Get missed notes count
     */
    getMissedNotes(): number {
        return this.notes.filter(n => n.missed).length;
    }
}

