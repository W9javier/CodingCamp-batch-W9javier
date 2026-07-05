/* ============================================
   AuraTimer - Main App Module
   ============================================ */

const App = {
    // DOM Elements
    elements: {
        settingsBtn: null,
        settingsModal: null,
        modalOverlay: null,
        closeModalBtn: null,
        saveSettingsBtn: null,
        clearDataBtn: null,
        toastContainer: null,
        workDurationInput: null,
        breakDurationInput: null,
        longDurationInput: null,
        autoPlayAudioCheckbox: null,
        enableNotificationCheckbox: null,
        enableNotificationAlertCheckbox: null
    },

    /**
     * Initialize App
     */
    init() {
        console.log('🌅 Initializing AuraTimer...');
        
        this.cacheElements();
        this.setupEventListeners();
        this.loadUserPreferences();
        this.initializeModules();
        this.setupNotifications();
        
        console.log('✅ AuraTimer initialized successfully');
    },

    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements.settingsBtn = document.getElementById('settingsBtn');
        this.elements.settingsModal = document.getElementById('settingsModal');
        this.elements.modalOverlay = document.getElementById('modalOverlay');
        this.elements.closeModalBtn = document.getElementById('closeModalBtn');
        this.elements.saveSettingsBtn = document.getElementById('saveSettingsBtn');
        this.elements.clearDataBtn = document.getElementById('clearDataBtn');
        this.elements.toastContainer = document.getElementById('toastContainer');
        
        // Settings inputs
        this.elements.workDurationInput = document.getElementById('workDuration');
        this.elements.breakDurationInput = document.getElementById('breakDuration');
        this.elements.longDurationInput = document.getElementById('longDuration');
        this.elements.autoPlayAudioCheckbox = document.getElementById('autoPlayAudio');
        this.elements.enableNotificationCheckbox = document.getElementById('enableNotification');
        this.elements.enableNotificationAlertCheckbox = document.getElementById('enableNotificationAlert');
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Settings modal
        this.elements.settingsBtn.addEventListener('click', () => this.openSettings());
        this.elements.modalOverlay.addEventListener('click', () => this.closeSettings());
        this.elements.closeModalBtn.addEventListener('click', () => this.closeSettings());
        this.elements.saveSettingsBtn.addEventListener('click', () => this.saveSettings());
        this.elements.clearDataBtn.addEventListener('click', () => this.clearAllData());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboardShortcuts(e));
    },

    /**
     * Load user preferences
     */
    loadUserPreferences() {
        const timerPrefs = Storage.getTimerPreferences();
        const audioPrefs = Storage.getAudioPreferences();
        const settings = Storage.getSettings();

        // Update timer inputs
        this.elements.workDurationInput.value = timerPrefs.work / 60;
        this.elements.breakDurationInput.value = timerPrefs.break / 60;
        this.elements.longDurationInput.value = timerPrefs.long / 60;

        // Update audio inputs
        this.elements.autoPlayAudioCheckbox.checked = audioPrefs.autoPlay;

        // Update settings
        this.elements.enableNotificationCheckbox.checked = settings.notificationEnabled;
        this.elements.enableNotificationAlertCheckbox.checked = settings.notificationAlertEnabled;
    },

    /**
     * Initialize all modules
     */
    initializeModules() {
        // Timer module is already initialized via DOMContentLoaded in timer.js
        // But we can trigger explicit init if needed
        console.log('📊 Modules initialized:');
        console.log('  ✓ Timer');
        console.log('  ✓ Soundscape');
        console.log('  ✓ Analytics');
    },

    /**
     * Setup notifications
     */
    setupNotifications() {
        if ('Notification' in window && Notification.permission === 'default') {
            requestNotificationPermission();
        }
    },

    /**
     * Open settings modal
     */
    openSettings() {
        this.elements.settingsModal.classList.add('active');
        this.elements.settingsModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    },

    /**
     * Close settings modal
     */
    closeSettings() {
        this.elements.settingsModal.classList.remove('active');
        this.elements.settingsModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = 'auto';
    },

    /**
     * Save settings
     */
    saveSettings() {
        try {
            // Get and validate inputs
            const workMinutes = Math.max(1, Math.min(60, parseInt(this.elements.workDurationInput.value) || 25));
            const breakMinutes = Math.max(1, Math.min(30, parseInt(this.elements.breakDurationInput.value) || 5));
            const longMinutes = Math.max(1, Math.min(60, parseInt(this.elements.longDurationInput.value) || 15));

            // Save timer preferences
            Storage.saveTimerPreferences({
                work: workMinutes * 60,
                break: breakMinutes * 60,
                long: longMinutes * 60
            });

            // Save audio preferences
            Storage.saveAudioPreferences({
                autoPlay: this.elements.autoPlayAudioCheckbox.checked
            });

            // Save general settings
            Storage.saveSettings({
                notificationEnabled: this.elements.enableNotificationCheckbox.checked,
                notificationAlertEnabled: this.elements.enableNotificationAlertCheckbox.checked
            });

            // Reload timer with new preferences
            if (typeof Timer !== 'undefined' && !Timer.state.isRunning) {
                Timer.loadPreferences();
                Timer.reset();
            }

            showToast('⚙️ Settings saved successfully', 'success');
            this.closeSettings();
        } catch (e) {
            console.error('Error saving settings:', e);
            showToast('Failed to save settings', 'error');
        }
    },

    /**
     * Clear all data
     */
    clearAllData() {
        if (confirm('⚠️ Are you sure? All your statistics and preferences will be deleted. This cannot be undone.')) {
            Analytics.clearAllData();
            this.closeSettings();
        }
    },

    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} e - Keyboard event
     */
    handleKeyboardShortcuts(e) {
        // Prevent shortcuts when typing in inputs
        if (e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') {
            return;
        }

        switch (e.code) {
            case 'Space':
                if (typeof Timer !== 'undefined') {
                    e.preventDefault();
                    if (Timer.state.isPaused) {
                        Timer.resume();
                    } else if (Timer.state.isRunning) {
                        Timer.pause();
                    } else {
                        Timer.start();
                    }
                }
                break;

            case 'KeyR':
                if (e.ctrlKey || e.metaKey) return; // Allow browser refresh
                if (typeof Timer !== 'undefined') {
                    e.preventDefault();
                    Timer.reset();
                }
                break;

            case 'KeyS':
                if (e.ctrlKey || e.metaKey) {
                    e.preventDefault();
                    this.openSettings();
                }
                break;

            case 'Escape':
                if (this.elements.settingsModal.classList.contains('active')) {
                    this.closeSettings();
                }
                break;

            case 'KeyN':
                if (typeof Soundscape !== 'undefined') {
                    e.preventDefault();
                    Soundscape.nextSound();
                }
                break;

            case 'KeyP':
                if (typeof Soundscape !== 'undefined') {
                    e.preventDefault();
                    Soundscape.previousSound();
                }
                break;

            case 'KeyM':
                if (typeof Soundscape !== 'undefined') {
                    e.preventDefault();
                    Soundscape.togglePlay();
                }
                break;
        }
    },

    /**
     * Get app state
     * @returns {object} - Current app state
     */
    getState() {
        return {
            timer: typeof Timer !== 'undefined' ? Timer.getState() : null,
            soundscape: typeof Soundscape !== 'undefined' ? Soundscape.getState() : null,
            analytics: typeof Analytics !== 'undefined' ? Analytics.getSummary() : null
        };
    }
};

/**
 * Global toast notification function
 * @param {string} message - Toast message
 * @param {string} type - Toast type (success, error, info)
 * @param {number} duration - Display duration in ms
 */
function showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('removing');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, duration);
}

/**
 * Global modal controller
 */
const ModalController = {
    /**
     * Open modal
     * @param {string} modalId - Modal element ID
     */
    open(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            modal.setAttribute('aria-hidden', 'false');
        }
    },

    /**
     * Close modal
     * @param {string} modalId - Modal element ID
     */
    close(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            modal.setAttribute('aria-hidden', 'true');
        }
    },

    /**
     * Toggle modal
     * @param {string} modalId - Modal element ID
     */
    toggle(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.toggle('active');
            const isActive = modal.classList.contains('active');
            modal.setAttribute('aria-hidden', !isActive);
        }
    }
};

/**
 * Initialize app when DOM is ready
 */
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

/**
 * Handle page visibility changes
 */
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Page is hidden
        if (typeof Soundscape !== 'undefined' && Soundscape.state.isPlaying) {
            console.log('Page hidden, audio continues...');
        }
    } else {
        // Page is visible again
        console.log('Page visible again');
    }
});

/**
 * Handle window beforeunload (optional: warn if timer is running)
 */
window.addEventListener('beforeunload', (e) => {
    if (typeof Timer !== 'undefined' && Timer.state.isRunning) {
        e.preventDefault();
        e.returnValue = 'Timer is still running. Are you sure you want to leave?';
        return e.returnValue;
    }
});

/**
 * Log keyboard shortcuts on init
 */
console.log(`
🌅 AuraTimer Keyboard Shortcuts:
  Space:     Start/Pause/Resume timer
  R:         Reset timer
  S:         Open Settings
  Esc:       Close Settings
  N:         Next soundscape
  P:         Previous soundscape
  M:         Mute/Unmute audio
`);
