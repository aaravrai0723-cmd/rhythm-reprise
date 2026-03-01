/**
 * Note System - Handles tap notes and chords
 */
export class Note {
    constructor(data) {
        this.hit = false;
        this.missed = false;
        this.rating = null;
        this.hitTime = 0;
        this.time = data.time;
        this.lanes = data.lanes;
        this.type = data.type;
        this.endTime = data.endTime;
    }
    /**
     * Check if this is a chord (multiple lanes)
     */
    isChord() {
        return this.lanes.length > 1;
    }
    /**
     * Check if note can be hit (not already hit/missed)
     */
    canHit() {
        return !this.hit && !this.missed;
    }
    /**
     * Mark note as hit with rating
     */
    markHit(rating, hitTime) {
        this.hit = true;
        this.rating = rating;
        this.hitTime = hitTime;
    }
    /**
     * Mark note as missed
     */
    markMissed() {
        this.missed = true;
        this.rating = 'miss';
    }
}
export class NoteManager {
    constructor(notesData) {
        this.notes = [];
        this.currentIndex = 0;
        this.notes = notesData.map(data => new Note(data));
        this.notes.sort((a, b) => a.time - b.time);
    }
    /**
     * Get notes that should be visible at current time
     */
    getVisibleNotes(currentTime, lookAhead = 1.5) {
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
    getHittableNotes(currentTime, window = 0.5) {
        return this.notes.filter(note => {
            if (!note.canHit())
                return false;
            if (note.type === 'hold')
                return false; // Handled separately
            return Math.abs(note.time - currentTime) <= window;
        });
    }
    /**
     * Get all notes
     */
    getAllNotes() {
        return this.notes;
    }
    /**
     * Mark notes as missed if they've passed the hit window
     * More forgiving - increased miss window for easier gameplay
     */
    checkMissedNotes(currentTime, missWindow = 0.6) {
        this.notes.forEach(note => {
            if (!note.canHit())
                return;
            if (note.type === 'hold')
                return; // Handled separately
            if (currentTime > note.time + missWindow) {
                note.markMissed();
            }
        });
    }
    /**
     * Get total note count
     */
    getTotalNotes() {
        return this.notes.length;
    }
    /**
     * Get hit notes count
     */
    getHitNotes() {
        return this.notes.filter(n => n.hit).length;
    }
    /**
     * Get missed notes count
     */
    getMissedNotes() {
        return this.notes.filter(n => n.missed).length;
    }
}
