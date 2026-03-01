/**
 * HUD (Heads-Up Display) - Gameplay UI overlay
 */

import { ScoringSystem } from '../gameplay/scoring.js';

export class HUD {
    private container: HTMLElement;
    private scoreElement!: HTMLElement;
    private comboElement!: HTMLElement;
    private accuracyElement!: HTMLElement;
    private ratingElements: Map<string, HTMLElement> = new Map();

    constructor(containerId: string) {
        const container = document.getElementById(containerId);
        if (!container) {
            throw new Error(`Container with id "${containerId}" not found`);
        }
        this.container = container;
        this.createElements();
    }

    /**
     * Create HUD elements
     */
    private createElements(): void {
        this.container.innerHTML = '';
        this.container.style.cssText = `
            position: absolute;
            top: 20px;
            left: 20px;
            color: white;
            font-family: Arial, sans-serif;
            z-index: 100;
            pointer-events: none;
        `;

        // Score
        const scoreContainer = document.createElement('div');
        scoreContainer.style.cssText = 'margin-bottom: 15px;';
        const scoreLabel = document.createElement('div');
        scoreLabel.textContent = 'Score:';
        scoreLabel.style.cssText = 'font-size: 18px; opacity: 0.8;';
        this.scoreElement = document.createElement('div');
        this.scoreElement.textContent = '0';
        this.scoreElement.style.cssText = 'font-size: 32px; font-weight: bold;';
        scoreContainer.appendChild(scoreLabel);
        scoreContainer.appendChild(this.scoreElement);
        this.container.appendChild(scoreContainer);

        // Combo
        const comboContainer = document.createElement('div');
        comboContainer.style.cssText = 'margin-bottom: 15px;';
        const comboLabel = document.createElement('div');
        comboLabel.textContent = 'Combo:';
        comboLabel.style.cssText = 'font-size: 18px; opacity: 0.8;';
        this.comboElement = document.createElement('div');
        this.comboElement.textContent = '0';
        this.comboElement.style.cssText = 'font-size: 32px; font-weight: bold; color: #4ecdc4;';
        comboContainer.appendChild(comboLabel);
        comboContainer.appendChild(this.comboElement);
        this.container.appendChild(comboContainer);

        // Accuracy
        const accuracyContainer = document.createElement('div');
        accuracyContainer.style.cssText = 'margin-bottom: 15px;';
        const accuracyLabel = document.createElement('div');
        accuracyLabel.textContent = 'Accuracy:';
        accuracyLabel.style.cssText = 'font-size: 18px; opacity: 0.8;';
        this.accuracyElement = document.createElement('div');
        this.accuracyElement.textContent = '100%';
        this.accuracyElement.style.cssText = 'font-size: 32px; font-weight: bold;';
        accuracyContainer.appendChild(accuracyLabel);
        accuracyContainer.appendChild(this.accuracyElement);
        this.container.appendChild(accuracyContainer);

        // Rating breakdown
        const ratingsContainer = document.createElement('div');
        ratingsContainer.style.cssText = 'margin-top: 30px; border-top: 2px solid rgba(255, 255, 255, 0.2); padding-top: 15px;';
        const ratingsLabel = document.createElement('div');
        ratingsLabel.textContent = 'Ratings:';
        ratingsLabel.style.cssText = 'font-size: 18px; opacity: 0.8; margin-bottom: 10px;';
        ratingsContainer.appendChild(ratingsLabel);

        const ratings = [
            { key: 'sick', label: 'SICK', color: '#00ff00' },
            { key: 'good', label: 'GOOD', color: '#ffff00' },
            { key: 'bad', label: 'BAD', color: '#ff8800' },
            { key: 'miss', label: 'MISS', color: '#ff0000' }
        ];

        ratings.forEach(rating => {
            const ratingDiv = document.createElement('div');
            ratingDiv.style.cssText = 'display: flex; justify-content: space-between; margin-bottom: 5px;';
            const label = document.createElement('span');
            label.textContent = rating.label + ':';
            label.style.cssText = `color: ${rating.color}; font-size: 16px;`;
            const count = document.createElement('span');
            count.textContent = '0';
            count.style.cssText = 'font-size: 16px;';
            ratingDiv.appendChild(label);
            ratingDiv.appendChild(count);
            ratingsContainer.appendChild(ratingDiv);
            this.ratingElements.set(rating.key, count);
        });

        this.container.appendChild(ratingsContainer);
    }

    /**
     * Update HUD with current scoring data
     */
    update(scoring: ScoringSystem): void {
        this.scoreElement.textContent = scoring.getScore().toLocaleString();
        this.comboElement.textContent = scoring.getCombo().toString();
        this.accuracyElement.textContent = scoring.getAccuracy() + '%';

        // Update combo animation
        if (scoring.getCombo() > 0) {
            this.comboElement.style.transform = 'scale(1.1)';
            this.comboElement.style.transition = 'transform 0.1s';
            setTimeout(() => {
                this.comboElement.style.transform = 'scale(1)';
            }, 100);
        }

        // Update ratings
        const ratings = scoring.getRatings();
        this.ratingElements.forEach((element, key) => {
            element.textContent = (ratings.get(key as any) || 0).toString();
        });
    }

    /**
     * Show HUD
     */
    show(): void {
        this.container.style.display = 'block';
    }

    /**
     * Hide HUD
     */
    hide(): void {
        this.container.style.display = 'none';
    }
}

