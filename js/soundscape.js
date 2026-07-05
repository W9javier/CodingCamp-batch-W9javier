/* ============================================
   AuraTimer - Soundscape Audio Module
   ============================================ */

const Soundscape = {
    // Soundscape library
    soundscapes: {
        'lo-fi': {
            name: 'Lo-Fi Beats',
            description: 'Soft rhythm for focus',
            emoji: '🎹',
            url: 'assets/sounds/lo-fi-beats.mp3'
        },
        'white-noise': {
            name: 'White Noise',
            description: 'Masking ambient noise',
            emoji: '❄️',
            url: 'assets/sounds/white-noise.mp3'
        },
        'ocean': {
            name: 'Ocean Waves',
            description: 'Relaxation and focus',
            emoji: '🌊',
            url: 'assets/sounds/ocean-waves.mp3'
        },
        'rain': {
            name: 'Rain Ambience',
            description: 'Natural concentration',
            emoji: '🌧️',
            url: 'assets/sounds/rain.mp3'
        }
    },

    // State
    state: {
        currentSound: 'lo-fi',
        isPlaying: false,
        volume: 60,
        soundOrder: ['lo-fi', 'white-noise', 'ocean', 'rain']
    },

    // DOM Elements
    elements: {
        audioPlayer: null,
        playSoundBtn: null,
        prevSoundBtn: null,
        nextSoundBtn: null,
        soundName: null,
        soundDescription: null,
        volumeSlider: null,
        volumeDisplay: null,
        soundItems: null
    },

    /**
     * Initialize Soundscape module
     */
    init() {
        this.cacheElements();
        this.setupEventListeners();
        this.loadPreferences();
        this.setupAudioPlayer();
        this.updateDisplay();
    },

    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements.audioPlayer = document.getElementById('audioPlayer');
        this.elements.playSoundBtn = document.getElementById('playSoundBtn');
        this.elements.prevSoundBtn = document.getElementById('prevSoundBtn');
        this.elements.nextSoundBtn = document.getElementById('nextSoundBtn');
        this.elements.soundName = document.getElementById('soundName');
        this.elements.soundDescription = document.getElementById('soundDescription');
        this.elements.volumeSlider = document.getElementById('volumeSlider');
        this.elements.volumeDisplay = document.getElementById('volumeDisplay');
        this.elements.soundItems = document.querySelectorAll('.sound-item');
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        this.elements.playSoundBtn.addEventListener('click', () => this.togglePlay());
        this.elements.prevSoundBtn.addEventListener('click', () => this.previousSound());
        this.elements.nextSoundBtn.addEventListener('click', () => this.nextSound());
        
        this.elements.volumeSlider.addEventListener('input', (e) => {
            this.setVolume(parseInt(e.target.value));
        });

        // Sound selection buttons
        this.elements.soundItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const soundKey = e.target.dataset.sound;
                this.selectSound(soundKey);
            });
        });

        // Audio events
        this.elements.audioPlayer.addEventListener('ended', () => {
            this.elements.audioPlayer.currentTime = 0;
            this.elements.audioPlayer.play();
        });

        this.elements.audioPlayer.addEventListener('play', () => {
            this.state.isPlaying = true;
            this.elements.playSoundBtn.classList.add('playing');
            this.updateButtonState();
        });

        this.elements.audioPlayer.addEventListener('pause', () => {
            this.state.isPlaying = false;
            this.elements.playSoundBtn.classList.remove('playing');
            this.updateButtonState();
        });
    },

    /**
     * Load preferences from storage
     */
    loadPreferences() {
        const prefs = Storage.getAudioPreferences();
        this.state.currentSound = prefs.sound || 'lo-fi';
        this.state.volume = prefs.volume || 60;
    },

    /**
     * Setup audio player
     */
    setupAudioPlayer() {
        if (!this.elements.audioPlayer) return;

        const soundUrl = this.soundscapes[this.state.currentSound].url;
        this.elements.audioPlayer.src = soundUrl;
        this.elements.audioPlayer.volume = this.state.volume / 100;
        this.elements.audioPlayer.loop = true;
    },

    /**
     * Play sound
     */
    play() {
        if (!this.elements.audioPlayer) return;

        this.elements.audioPlayer.play().catch(e => {
            console.warn('Audio playback failed:', e);
        });
    },

    /**
     * Pause sound
     */
    pause() {
        if (!this.elements.audioPlayer) return;
        this.elements.audioPlayer.pause();
    },

    /**
     * Toggle play/pause
     */
    togglePlay() {
        if (this.state.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    },

    /**
     * Select specific sound
     * @param {string} soundKey - Sound key
     */
    selectSound(soundKey) {
        if (!this.soundscapes[soundKey]) return;

        const wasPlaying = this.state.isPlaying;
        if (wasPlaying) this.pause();

        this.state.currentSound = soundKey;
        this.setupAudioPlayer();
        this.updateDisplay();

        // Save preference
        Storage.saveAudioPreferences({ sound: soundKey });

        // Update UI
        this.updateSoundButtons();

        if (wasPlaying) {
            this.play();
        }
    },

    /**
     * Next sound
     */
    nextSound() {
        const currentIndex = this.state.soundOrder.indexOf(this.state.currentSound);
        const nextIndex = (currentIndex + 1) % this.state.soundOrder.length;
        this.selectSound(this.state.soundOrder[nextIndex]);
    },

    /**
     * Previous sound
     */
    previousSound() {
        const currentIndex = this.state.soundOrder.indexOf(this.state.currentSound);
        const prevIndex = (currentIndex - 1 + this.state.soundOrder.length) % this.state.soundOrder.length;
        this.selectSound(this.state.soundOrder[prevIndex]);
    },

    /**
     * Set volume
     * @param {number} percent - Volume percentage (0-100)
     */
    setVolume(percent) {
        this.state.volume = Math.max(0, Math.min(100, percent));
        
        if (this.elements.audioPlayer) {
            this.elements.audioPlayer.volume = this.state.volume / 100;
        }

        this.elements.volumeSlider.value = this.state.volume;
        this.elements.volumeDisplay.textContent = `${this.state.volume}%`;

        // Save preference
        Storage.saveAudioPreferences({ volume: this.state.volume });
    },

    /**
     * Update display with current sound info
     */
    updateDisplay() {
        const sound = this.soundscapes[this.state.currentSound];
        if (!sound) return;

        this.elements.soundName.textContent = sound.name;
        this.elements.soundDescription.textContent = sound.description;
        this.elements.volumeSlider.value = this.state.volume;
        this.elements.volumeDisplay.textContent = `${this.state.volume}%`;

        this.updateSoundButtons();
    },

    /**
     * Update sound button states
     */
    updateSoundButtons() {
        this.elements.soundItems.forEach(item => {
            item.classList.remove('active');
            if (item.dataset.sound === this.state.currentSound) {
                item.classList.add('active');
            }
        });
    },

    /**
     * Update button states
     */
    updateButtonState() {
        if (this.state.isPlaying) {
            this.elements.playSoundBtn.textContent = '⏸';
        } else {
            this.elements.playSoundBtn.textContent = '▶';
        }
    },

    /**
     * Get current sound info
     * @returns {object} - Sound information
     */
    getCurrentSound() {
        return {
            key: this.state.currentSound,
            ...this.soundscapes[this.state.currentSound]
        };
    },

    /**
     * Get all soundscapes
     * @returns {object} - All soundscapes
     */
    getAllSoundscapes() {
        return this.soundscapes;
    },

    /**
     * Get current state
     * @returns {object} - Current state
     */
    getState() {
        return deepClone(this.state);
    }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    Soundscape.init();
});
