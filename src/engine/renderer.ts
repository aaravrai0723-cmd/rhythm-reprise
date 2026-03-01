/**
 * Renderer Engine - Canvas-based rendering with perspective effects
 * Handles highway perspective, lane rendering, and visual effects
 */

export class Renderer {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private width: number;
    private height: number;
    private highwayWidth: number = 0; // Width of the highway area (centered)
    private highwayX: number = 0; // X offset to center the highway
    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        const context = canvas.getContext('2d');
        if (!context) {
            throw new Error('Could not get 2D context');
        }
        this.ctx = context;
        this.width = canvas.width;
        this.height = canvas.height;
        // Initialize highway dimensions
        this.highwayWidth = Math.min(this.width * 0.6, 800);
        this.highwayX = (this.width - this.highwayWidth) / 2;
    }

    resize(width: number, height: number): void {
        this.canvas.width = width;
        this.canvas.height = height;
        this.width = width;
        this.height = height;
        // Calculate highway width (60% of screen width, max 800px)
        this.highwayWidth = Math.min(width * 0.6, 800);
        // Center the highway
        this.highwayX = (width - this.highwayWidth) / 2;
    }

    clear(): void {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }

    /**
     * Draw highway with straight vertical lanes (centered)
     */
    drawHighway(
        hitY: number,
        perspective: boolean = false,
        laneColors: string[] = ['#ff6b6b', '#4ecdc4', '#ffe66d', '#95e1d3']
    ): void {
        const lanes = 4;
        const laneWidth = this.highwayWidth / lanes;

        // Draw background gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
        gradient.addColorStop(0, '#0a0a1a');
        gradient.addColorStop(0.5, '#1a1a2e');
        gradient.addColorStop(1, '#0a0a1a');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.width, this.height);

        // Draw lane dividers - straight vertical lines
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        this.ctx.lineWidth = 2;

        for (let i = 0; i <= lanes; i++) {
            const x = this.highwayX + i * laneWidth;
            
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.height);
            this.ctx.stroke();
        }

        // Draw lane backgrounds with colors - straight vertical rectangles
        for (let i = 0; i < lanes; i++) {
            const x1 = this.highwayX + i * laneWidth;
            const x2 = this.highwayX + (i + 1) * laneWidth;

            this.ctx.fillStyle = laneColors[i] + '10';
            this.ctx.fillRect(x1, 0, x2 - x1, this.height);
        }
    }

    /**
     * Calculate lane X position - straight vertical lanes (centered)
     */
    getLaneX(lane: number, y: number, hitY: number, perspective: boolean = false): number {
        const lanes = 4;
        const laneWidth = this.highwayWidth / lanes;
        
        // Straight vertical lanes - X position is constant regardless of Y
        // Add highwayX offset to center the lanes
        return this.highwayX + lane * laneWidth + laneWidth / 2;
    }

    /**
     * Calculate note scale based on Y position (perspective)
     * Now returns constant size (no scaling)
     */
    getNoteScale(y: number, hitY: number): number {
        // Return constant scale - notes stay the same size regardless of position
        return 1.0;
    }

    /**
     * Draw a note at a specific position
     */
    drawNote(
        lane: number,
        y: number,
        hitY: number,
        color: string,
        scale: number = 1.0,
        alpha: number = 1.0
    ): void {
        const x = this.getLaneX(lane, y, hitY, false);
        const noteScale = this.getNoteScale(y, hitY) * scale;
        const size = 30 * noteScale;

        // Skip drawing if size is invalid
        if (size <= 0) return;

        this.ctx.save();
        this.ctx.globalAlpha = alpha;
        
        // Glow effect
        this.ctx.shadowBlur = 20 * noteScale;
        this.ctx.shadowColor = color;
        
        // Note circle
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(x, y, size, 0, Math.PI * 2);
        this.ctx.fill();

        // Arrow symbol
        const arrowSymbols = ['←', '↓', '↑', '→'];
        this.ctx.fillStyle = 'white';
        this.ctx.font = `bold ${20 * noteScale}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.shadowBlur = 0;
        this.ctx.fillText(arrowSymbols[lane], x, y);

        this.ctx.restore();
    }

    /**
     * Draw sustain note (head, body, tail)
     * FNF-style: Head appears at the start time, body extends UPWARD from head to tail
     * The head slides from top of screen down to hit line
     * Tail is above the head (smaller Y value) - body extends upward
     */
    drawSustain(
        lane: number,
        startY: number,
        endY: number,
        hitY: number,
        color: string,
        alpha: number = 1.0,
        isHeld: boolean = false
    ): void {
        // In our coordinate system, smaller Y = higher on screen (top), larger Y = lower (bottom)
        // startY is the head position (what you hit, slides down to hitY)
        // endY is the tail position (where sustain ends, also slides down)
        // When sustain first appears: endY < startY (tail is ABOVE head - smaller Y value)
        // Body extends UPWARD from head to tail
        
        // The head is always at startY position (the note you hit)
        const headY = startY;
        
        // The tail is at endY - when sustain first appears, tail is above head (endY < startY)
        // As time progresses, both slide down, but tail is always above head until they meet
        let tailY = endY;
        
        // If being held and head has reached/passed the hit line, clip the body at hit line
        let clippedTailY = tailY;
        let shouldDrawHead = true;
        let headDrawY = headY; // Y position to draw the head at
        
        if (isHeld && headY >= hitY) {
            // Head has reached the receptor - when held, keep tail visible
            // Don't clip tail above hit line - let it continue showing above
            // Only clip if tail would be way above screen
            if (tailY < hitY) {
                // Tail is above hit line - keep it visible
                clippedTailY = tailY;
            } else {
                // Tail has scrolled past hit line - show it at hit line
                clippedTailY = hitY;
            }
            // When held and past hit line, draw head at hit line position (keep it visible)
            if (headY > hitY) {
                headDrawY = hitY; // Draw head at hit line when held
            }
        }
        
        // Ensure tail is above or at head position (tail has smaller or equal Y)
        // When sustain first appears, endY < startY, so tail is naturally above head
        const topY = Math.min(headY, clippedTailY); // Top of sustain (tail or head)
        const bottomY = Math.max(headY, clippedTailY); // Bottom of sustain (head)
        
        const laneX = this.getLaneX(lane, headY, hitY, false);
        const bodyWidth = 40 * this.getNoteScale((topY + bottomY) / 2, hitY);

        this.ctx.save();
        this.ctx.globalAlpha = alpha;

        // Draw body extending UPWARD from head to tail
        // Body should extend from head upward to tail (tail is above head when first appearing)
        // Start body slightly above the head circle so the head is visible on bottom
        const bodyBottomY = headY - 40; // Start body above the head circle
        const bodyTopY = clippedTailY; // Body extends up to tail
        
        // Only draw body if tail is above head (endY < startY) or if they're close
        // Body extends from head upward to tail
        if (bodyTopY < bodyBottomY || isHeld) {
            let bodyStartY = bodyTopY;
            let bodyEndY = bodyBottomY;
            
            // If held and head past hit line, clip body appropriately
            if (isHeld && headY >= hitY) {
                // Body should extend from hit line upward to tail (if tail is above hit line)
                // or from hit line to hit line (if tail has scrolled past)
                if (clippedTailY < hitY) {
                    // Tail is above hit line - body extends from tail to hit line
                    bodyStartY = clippedTailY;
                    bodyEndY = hitY;
                } else {
                    // Tail has scrolled past - body extends from hit line to hit line (minimal)
                    bodyStartY = hitY;
                    bodyEndY = hitY;
                }
            }
            
            const bodyHeight = bodyEndY - bodyStartY;
            
            if (bodyHeight > 0) {
                // Create gradient from tail (top, semi-transparent) to head (bottom, opaque)
                const gradient = this.ctx.createLinearGradient(laneX, bodyStartY, laneX, bodyEndY);
                gradient.addColorStop(0, color + '80'); // Top (tail) - semi-transparent
                gradient.addColorStop(1, color + 'FF'); // Bottom (head) - opaque
                
                this.ctx.fillStyle = gradient;
                this.ctx.fillRect(laneX - bodyWidth / 2, bodyStartY, bodyWidth, bodyHeight);
            }
        }

        // Draw tail (end note circle)
        // When held, only show tail if it's above the hit line (hasn't scrolled past yet)
        // When not held, draw if tail is above head (endY < startY)
        const shouldDrawTail = isHeld 
            ? (clippedTailY < hitY && clippedTailY > -1000) // When held, only show if tail is above hit line
            : (endY < startY && clippedTailY > -1000); // When not held, show if tail is above head
        
        if (shouldDrawTail) {
            const tailSize = 30 * this.getNoteScale(clippedTailY, hitY);
            // Only draw if size is positive
            if (tailSize > 0) {
                this.ctx.fillStyle = color;
                this.ctx.shadowBlur = 15;
                this.ctx.shadowColor = color;
                this.ctx.beginPath();
                this.ctx.arc(laneX, clippedTailY, tailSize, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }

        this.ctx.restore();
        
        // Draw head note LAST (after body) so it appears on top - FNF-style
        // Always draw head when sustain is visible (from top of screen down to past hit line)
        // When held, always draw the head (even if past hit line - draw it at hit line)
        // Always draw if held, or if head is in visible range
        const shouldDraw = isHeld || (shouldDrawHead && headY >= -1000 && headY <= hitY + 100);
        if (shouldDraw) {
            const headSize = 40 * this.getNoteScale(headDrawY, hitY);
            // Only draw if size is positive
            if (headSize <= 0) return;
            
            this.ctx.save();
            this.ctx.globalAlpha = alpha;
            
            // Outer glow
            this.ctx.shadowBlur = 30;
            this.ctx.shadowColor = color;
            
            // Main note circle - use headDrawY (which is hitY when held and past hit line)
            this.ctx.fillStyle = color;
            this.ctx.beginPath();
            this.ctx.arc(laneX, headDrawY, headSize, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Border ring for definition
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(laneX, headDrawY, headSize, 0, Math.PI * 2);
            this.ctx.stroke();
            
            // Inner highlight for 3D effect
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
            this.ctx.beginPath();
            this.ctx.arc(laneX, headDrawY - headSize * 0.25, headSize * 0.5, 0, Math.PI * 2);
            this.ctx.fill();
            
            // Arrow symbol
            const arrowSymbols = ['←', '↓', '↑', '→'];
            this.ctx.fillStyle = 'white';
            this.ctx.font = `bold ${28 * this.getNoteScale(headDrawY, hitY)}px Arial`;
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.shadowBlur = 5;
            this.ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
            this.ctx.fillText(arrowSymbols[lane], laneX, headDrawY);
            
            this.ctx.restore();
        }
    }

    /**
     * Draw receptor at hit line
     */
    drawReceptor(
        lane: number,
        hitY: number,
        color: string,
        pressed: boolean = false,
        scale: number = 1.0
    ): void {
        const x = this.getLaneX(lane, hitY, hitY, false);
        const size = 40 * scale; // Reduced from 60 to 40 for smaller receptors

        this.ctx.save();

        // Glow when pressed
        if (pressed) {
            this.ctx.shadowBlur = 30;
            this.ctx.shadowColor = color;
        } else {
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = 'rgba(255, 255, 255, 0.3)';
        }

        // Receptor circle
        this.ctx.fillStyle = pressed ? color : 'rgba(255, 255, 255, 0.2)';
        this.ctx.beginPath();
        this.ctx.arc(x, hitY, size, 0, Math.PI * 2);
        this.ctx.fill();

        // Arrow symbol
        const arrowSymbols = ['←', '↓', '↑', '→'];
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.shadowBlur = 0;
        this.ctx.fillText(arrowSymbols[lane], x, hitY);

        this.ctx.restore();
    }

    /**
     * Draw text with effects
     */
    drawText(
        text: string,
        x: number,
        y: number,
        size: number,
        color: string = 'white',
        align: 'left' | 'center' | 'right' = 'center'
    ): void {
        this.ctx.save();
        this.ctx.fillStyle = color;
        this.ctx.font = `bold ${size}px Arial`;
        this.ctx.textAlign = align;
        this.ctx.textBaseline = 'middle';
        this.ctx.shadowBlur = 10;
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillText(text, x, y);
        this.ctx.restore();
    }

    getContext(): CanvasRenderingContext2D {
        return this.ctx;
    }

    getCanvas(): HTMLCanvasElement {
        return this.canvas;
    }

    /**
     * Draw countdown number
     */
    drawCountdown(number: number): void {
        this.clear();
        
        // Draw background
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Draw countdown number
        const text = number > 0 ? number.toString() : 'GO!';
        const fontSize = number > 0 ? 120 : 100;
        
        this.ctx.save();
        this.ctx.fillStyle = number > 0 ? '#ffffff' : '#ffe66d';
        this.ctx.font = `bold ${fontSize}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        // Add glow effect
        this.ctx.shadowBlur = 50;
        this.ctx.shadowColor = number > 0 ? '#ffffff' : '#ffe66d';
        
        this.ctx.fillText(text, this.width / 2, this.height / 2);
        this.ctx.restore();
    }
}

