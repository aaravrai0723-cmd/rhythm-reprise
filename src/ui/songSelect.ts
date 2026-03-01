/**
 * Song Select UI - Displays available songs and allows selection
 */

import { ChartLoader, SongMeta } from '../gameplay/chartLoader.js';

export interface SongInfo {
    path: string;
    meta: SongMeta;
}

export class SongSelectUI {
    private container: HTMLElement;
    private songs: SongInfo[] = [];
    private onSongSelected: ((songPath: string) => void) | null = null;
    private onSettingsClick: (() => void) | null = null;
    private currentView: 'list' | 'detail' = 'list';
    private selectedSong: SongInfo | null = null;

    constructor(containerId: string) {
        const container = document.getElementById(containerId);
        if (!container) {
            throw new Error(`Container with id "${containerId}" not found`);
        }
        this.container = container;
    }

    /**
     * Set callback for when a song is selected
     */
    setOnSongSelected(callback: (songPath: string) => void): void {
        this.onSongSelected = callback;
    }

    /**
     * Set callback for when settings button is clicked
     */
    setOnSettingsClick(callback: () => void): void {
        this.onSettingsClick = callback;
    }

    /**
     * Load and display available songs
     */
    async loadSongs(): Promise<void> {
        try {
            const songList = await ChartLoader.getSongList();
            this.songs = [];

            for (const songPath of songList) {
                try {
                    const meta = await ChartLoader.loadMeta(`/songs/${songPath}/meta.json`);
                    this.songs.push({
                        path: songPath,
                        meta: meta
                    });
                } catch (e) {
                    console.warn(`Failed to load meta for ${songPath}:`, e);
                }
            }

            this.render();
        } catch (e) {
            console.error('Failed to load songs:', e);
            // Show error or fallback
            this.renderError();
        }
    }

    /**
     * Render song select UI
     */
    private render(): void {
        if (this.currentView === 'detail' && this.selectedSong) {
            this.renderDetailView();
        } else {
            this.renderListView();
        }
    }

    /**
     * Render list view (song names only)
     */
    private renderListView(): void {
        this.container.innerHTML = '';

        // Header with title and settings button
        const header = document.createElement('div');
        header.style.cssText = 'display: flex; justify-content: space-between; align-items: center; width: 100%; max-width: 800px; margin: 0 auto 40px;';

        const title = document.createElement('h1');
        title.textContent = 'Select a Song';
        title.style.cssText = 'color: white; font-size: 48px; margin: 0; flex: 1; text-align: center;';

        const settingsButton = document.createElement('button');
        settingsButton.textContent = '⚙️ Settings';
        settingsButton.style.cssText = `
            padding: 12px 24px;
            font-size: 18px;
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.6), rgba(118, 75, 162, 0.6));
            border: 2px solid rgba(102, 126, 234, 0.5);
            border-radius: 10px;
            color: white;
            cursor: pointer;
            font-weight: bold;
            transition: transform 0.2s, box-shadow 0.2s;
        `;
        settingsButton.addEventListener('mouseenter', () => {
            settingsButton.style.transform = 'scale(1.05)';
            settingsButton.style.boxShadow = '0 5px 20px rgba(102, 126, 234, 0.5)';
        });
        settingsButton.addEventListener('mouseleave', () => {
            settingsButton.style.transform = 'scale(1)';
            settingsButton.style.boxShadow = 'none';
        });

        settingsButton.addEventListener('click', () => {
            if (this.onSettingsClick) {
                this.onSettingsClick();
            }
        });

        header.appendChild(title);
        header.appendChild(settingsButton);
        this.container.appendChild(header);

        if (this.songs.length === 0) {
            const noSongs = document.createElement('p');
            noSongs.textContent = 'No songs available';
            noSongs.style.cssText = 'text-align: center; color: white; font-size: 24px;';
            this.container.appendChild(noSongs);
            return;
        }

        const songList = document.createElement('div');
        songList.style.cssText = 'display: flex; flex-direction: column; gap: 15px; align-items: center; max-width: 800px; margin: 0 auto;';

        this.songs.forEach(song => {
            const songItem = this.createSongListItem(song);
            songList.appendChild(songItem);
        });

        this.container.appendChild(songList);
    }

    /**
     * Render detail view (full song information)
     */
    private renderDetailView(): void {
        if (!this.selectedSong) return;

        this.container.innerHTML = '';

        // Header with back button and settings button
        const header = document.createElement('div');
        header.style.cssText = 'display: flex; justify-content: space-between; align-items: center; width: 100%; max-width: 800px; margin: 0 auto 30px;';

        const backButton = document.createElement('button');
        backButton.textContent = '← Back';
        backButton.style.cssText = `
            padding: 10px 20px;
            font-size: 16px;
            background: rgba(102, 126, 234, 0.3);
            border: 2px solid rgba(102, 126, 234, 0.5);
            border-radius: 8px;
            color: white;
            cursor: pointer;
            transition: transform 0.2s;
        `;
        backButton.addEventListener('click', () => {
            this.selectedSong = null;
            this.currentView = 'list';
            this.render();
        });
        backButton.addEventListener('mouseenter', () => {
            backButton.style.transform = 'scale(1.05)';
        });
        backButton.addEventListener('mouseleave', () => {
            backButton.style.transform = 'scale(1)';
        });

        const settingsButton = document.createElement('button');
        settingsButton.textContent = '⚙️ Settings';
        settingsButton.style.cssText = `
            padding: 10px 20px;
            font-size: 16px;
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.6), rgba(118, 75, 162, 0.6));
            border: 2px solid rgba(102, 126, 234, 0.5);
            border-radius: 8px;
            color: white;
            cursor: pointer;
            font-weight: bold;
            transition: transform 0.2s, box-shadow 0.2s;
        `;
        settingsButton.addEventListener('mouseenter', () => {
            settingsButton.style.transform = 'scale(1.05)';
            settingsButton.style.boxShadow = '0 5px 20px rgba(102, 126, 234, 0.5)';
        });
        settingsButton.addEventListener('mouseleave', () => {
            settingsButton.style.transform = 'scale(1)';
            settingsButton.style.boxShadow = 'none';
        });
        settingsButton.addEventListener('click', () => {
            if (this.onSettingsClick) {
                this.onSettingsClick();
            }
        });

        header.appendChild(backButton);
        header.appendChild(settingsButton);
        this.container.appendChild(header);

        const detailCard = document.createElement('div');
        detailCard.style.cssText = `
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.4), rgba(118, 75, 162, 0.4));
            border: 2px solid rgba(255, 255, 255, 0.3);
            border-radius: 20px;
            padding: 50px;
            max-width: 700px;
            margin: 0 auto;
            text-align: center;
        `;

        const title = document.createElement('h1');
        title.textContent = this.selectedSong.meta.title;
        title.style.cssText = 'color: white; font-size: 48px; margin: 0 0 15px 0; font-weight: bold;';

        const artist = document.createElement('h2');
        artist.textContent = `by ${this.selectedSong.meta.artist}`;
        artist.style.cssText = 'color: rgba(255, 255, 255, 0.9); font-size: 28px; margin: 0 0 40px 0; font-weight: normal;';

        const details = document.createElement('div');
        details.style.cssText = 'display: flex; flex-direction: column; gap: 20px; margin-bottom: 40px;';

        const difficulty = document.createElement('div');
        difficulty.innerHTML = `<div style="font-size: 18px; opacity: 0.8; margin-bottom: 5px;">Difficulty</div><div style="font-size: 32px; font-weight: bold; color: #95e1d3;">${this.selectedSong.meta.difficulty}</div>`;

        details.appendChild(difficulty);

        const buttonContainer = document.createElement('div');
        buttonContainer.style.cssText = 'display: flex; gap: 20px; justify-content: center;';

        const playButton = document.createElement('button');
        playButton.textContent = 'Play';
        playButton.style.cssText = `
            padding: 15px 50px;
            font-size: 24px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border: none;
            border-radius: 10px;
            color: white;
            cursor: pointer;
            font-weight: bold;
            transition: transform 0.2s, box-shadow 0.2s;
        `;
        playButton.addEventListener('mouseenter', () => {
            playButton.style.transform = 'scale(1.05)';
            playButton.style.boxShadow = '0 10px 30px rgba(102, 126, 234, 0.5)';
        });
        playButton.addEventListener('mouseleave', () => {
            playButton.style.transform = 'scale(1)';
            playButton.style.boxShadow = 'none';
        });
        playButton.addEventListener('click', () => {
            if (this.onSongSelected && this.selectedSong) {
                this.onSongSelected(`/songs/${this.selectedSong.path}/audio.mp3`);
            }
        });

        buttonContainer.appendChild(playButton);

        detailCard.appendChild(title);
        detailCard.appendChild(artist);
        detailCard.appendChild(details);
        detailCard.appendChild(buttonContainer);

        this.container.appendChild(detailCard);
    }

    /**
     * Create a song list item (name only)
     */
    private createSongListItem(song: SongInfo): HTMLElement {
        const item = document.createElement('div');
        item.style.cssText = `
            background: linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3));
            border: 2px solid rgba(255, 255, 255, 0.2);
            border-radius: 15px;
            padding: 20px 40px;
            width: 100%;
            max-width: 600px;
            min-height: 100px;
            cursor: pointer;
            transition: transform 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
            text-align: center;
            position: relative;
            overflow: hidden;
        `;
        
        // Try to load custom song card image
        const customImagePaths = [
            `/songs/${song.path}/card.png`,
            `/songs/${song.path}/card.jpg`,
            `/songs/${song.path}/card.jpeg`,
            `/songs/${song.path}/card.webp`,
            `/songs/${song.path}/button.png`,
            `/songs/${song.path}/button.jpg`,
            `/songs/${song.path}/button.jpeg`,
            `/songs/${song.path}/button.webp`,
        ];
        
        let hasCustomImage = false;
        const customImage = document.createElement('img');
        customImage.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: contain;
            object-position: center;
            z-index: 0;
        `;
        
        // If meta.json has a card field, use that first
        if ((song.meta as any).card) {
            customImage.src = (song.meta as any).card;
            hasCustomImage = true;
        } else {
            customImage.src = customImagePaths[0];
        }
        
        const title = document.createElement('h2');
        title.textContent = song.meta.title;
        title.style.cssText = `
            color: white;
            font-size: 36px;
            margin: 0;
            font-weight: bold;
            position: relative;
            z-index: 1;
            text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
            padding: 20px 40px;
        `;

        customImage.onload = () => {
            hasCustomImage = true;
            item.style.background = 'transparent';
            item.style.border = 'none';
            item.style.padding = '0';
            // Set height based on image aspect ratio to maintain clean scaling
            // For 6:1 ratio (600x100 or 1200x200), this will work perfectly
            const aspectRatio = customImage.naturalWidth / customImage.naturalHeight;
            const targetWidth = 600; // max-width of the button
            const calculatedHeight = targetWidth / aspectRatio;
            item.style.height = `${calculatedHeight}px`;
            // Hide the title text when custom image is loaded
            title.style.display = 'none';
            item.appendChild(customImage);
        };
        
        customImage.onerror = () => {
            // Try next image path
            let currentIndex = customImagePaths.indexOf(customImage.src);
            if (currentIndex === -1) currentIndex = 0;
            
            if (currentIndex < customImagePaths.length - 1) {
                customImage.src = customImagePaths[currentIndex + 1];
            } else {
                // No custom image found, use default styling
                hasCustomImage = false;
                // Show the title text if no custom image
                title.style.display = 'block';
            }
        };
        
        // Add hover effects
        item.addEventListener('mouseenter', () => {
            item.style.transform = 'scale(1.05)';
            item.style.boxShadow = '0 10px 30px rgba(102, 126, 234, 0.5)';
            if (!hasCustomImage) {
                item.style.background = 'linear-gradient(135deg, rgba(102, 126, 234, 0.5), rgba(118, 75, 162, 0.5))';
            }
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.transform = 'scale(1)';
            item.style.boxShadow = 'none';
            if (!hasCustomImage) {
                item.style.background = 'linear-gradient(135deg, rgba(102, 126, 234, 0.3), rgba(118, 75, 162, 0.3))';
            }
        });

        item.addEventListener('click', () => {
            this.selectedSong = song;
            this.currentView = 'detail';
            this.render();
        });

        item.appendChild(title);

        return item;
    }

    /**
     * Render error state
     */
    private renderError(): void {
        this.container.innerHTML = '';
        const error = document.createElement('p');
        error.textContent = 'Failed to load songs. Please check the /songs directory.';
        error.style.cssText = 'text-align: center; color: #ff6b6b; font-size: 24px;';
        this.container.appendChild(error);
    }

    /**
     * Show song select
     */
    show(): void {
        this.container.style.display = 'block';
    }

    /**
     * Hide song select
     */
    hide(): void {
        this.container.style.display = 'none';
    }
}

