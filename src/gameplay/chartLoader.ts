/**
 * Chart Loader - Loads and parses chart files
 */

export interface ChartData {
    offset?: number; // Optional offset in seconds (for compatibility)
    notes: Array<{
        time: number; // Time in seconds (with decimals)
        lanes: number[];
        type: 'tap' | 'hold';
        endTime?: number; // End time in seconds (with decimals)
    }>;
}

export interface SongMeta {
    title: string;
    artist: string;
    difficulty: string;
    duration?: number; // Duration in seconds
    laneColors?: string[]; // Optional hex color codes for each lane [left, down, up, right]
}

export class ChartLoader {
    /**
     * Load chart JSON file
     */
    static async loadChart(path: string): Promise<ChartData> {
        const response = await fetch(path);
        if (!response.ok) {
            throw new Error(`Failed to load chart: ${response.statusText}`);
        }
        const data = await response.json();
        return data as ChartData;
    }

    /**
     * Load song metadata
     */
    static async loadMeta(path: string): Promise<SongMeta> {
        const response = await fetch(path);
        if (!response.ok) {
            throw new Error(`Failed to load meta: ${response.statusText}`);
        }
        const data = await response.json();
        return data as SongMeta;
    }

    /**
     * Validate chart data
     */
    static validateChart(chart: ChartData): boolean {
        if (!Array.isArray(chart.notes)) return false;
        
        for (const note of chart.notes) {
            if (typeof note.time !== 'number' || note.time < 0) return false;
            if (!Array.isArray(note.lanes) || note.lanes.length === 0) return false;
            if (note.lanes.some(lane => lane < 0 || lane > 3)) return false;
            // Allow holds without endTime (infinite holds) or with endTime > startTime
            if (note.type === 'hold' && note.endTime !== undefined && note.endTime !== null && note.endTime <= note.time) return false;
        }
        
        return true;
    }

    /**
     * Get list of available songs from /songs directory
     * Note: This requires a server-side implementation or pre-defined list
     */
    static async getSongList(): Promise<string[]> {
        // In a real implementation, this would fetch from a server endpoint
        // For now, return a hardcoded list or use a manifest file
        try {
            const response = await fetch('/songs/manifest.json');
            if (response.ok) {
                const manifest = await response.json();
                return manifest.songs || [];
            }
        } catch (e) {
            // Fallback to checking common structure
        }
        
        // Default fallback
        return ['exampleSong'];
    }
}

