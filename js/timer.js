/* ============================================
   AuraTimer - Timer Module
   ============================================ */

const Timer = {
    // State
    state: {
        isRunning: false,
        isPaused: false,
        timeRemaining: 1500,     // 25 minutes
        totalTime: 1500,
        currentPhase: 'work',    // 'work', 'break', 'long-break'
        sessionsCompleted: 0,
        intervalId: null
    },

    // DOM Elements
    elements: {
        timerDisplay: null,
        startBtn: null,
        pauseBtn: null,
        resetBtn: null,
        timerSection: null,
        phaseIndicator: null,
        presetBtns: null,
        progressRing: null
    },

    /**
     * Initialize Timer module
     */
    init() {
        this.cacheElements();
        this.setupEventListeners();
        this.loadPreferences();
        this.updateDisplay();
    },

    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements.timerDisplay = document.getElementById('timerDisplay');
        this.elements.startBtn = document.getElementById('startBtn');
        this.elements.pauseBtn = document.getElementById('pauseBtn');
        this.elements.resetBtn = document.getElementById('resetBtn');
        this.elements.timerSection = document.querySelector('.timer-section');
        this.elements.phaseIndicator = document.getElementById('phaseIndicator');
        this.elements.presetBtns = document.querySelectorAll('.preset-btn');
        this.elements.progressRing = document.getElementById('progressRing');
    },

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        this.elements.startBtn.addEventListener('click', () => this.start());
        this.elements.pauseBtn.addEventListener('click', () => this.pause());
        this.elements.resetBtn.addEventListener('click', () => this.reset());

        // Preset buttons
        this.elements.presetBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const duration = parseInt(e.target.dataset.duration);
                this.setDuration(duration);
                this.updatePresetButtons(e.target);
            });
        });
    },

    /**
     * Load timer preferences from storage
     */
    loadPreferences() {
        const prefs = Storage.getTimerPreferences();
        this.state.totalTime = prefs.work;
        this.state.timeRemaining = prefs.work;
    },

    /**
     * Start the timer
     */
    start() {
        if (this.state.isRunning) return;

        this.state.isRunning = true;
        this.state.isPaused = false;
        
        this.elements.startBtn.disabled = true;
        this.elements.pauseBtn.disabled = false;
        this.elements.timerSection.classList.add('running');

        // Trigger audio play if auto-play enabled
        if (Storage.getAudioPreferences().autoPlay) {
            Soundscape.play();
        }

        // Update phase visual
        this.updatePhaseVisuals();

        // Start countdown
        this.state.intervalId = setInterval(() => {
            this.state.timeRemaining--;

            if (this.state.timeRemaining <= 0) {
                this.complete();
            } else {
                this.updateDisplay();
                this.updateProgressRing();
            }
        }, 1000);
    },

    /**
     * Pause the timer
     */
    pause() {
        if (!this.state.isRunning) return;

        this.state.isRunning = false;
        this.state.isPaused = true;

        clearInterval(this.state.intervalId);

        this.elements.startBtn.disabled = false;
        this.elements.pauseBtn.disabled = true;
        this.elements.timerSection.classList.remove('running');
        this.elements.timerSection.classList.add('paused');
    },

    /**
     * Resume the timer
     */
    resume() {
        if (this.state.isRunning || !this.state.isPaused) return;

        this.state.isRunning = true;
        this.state.isPaused = false;

        this.elements.startBtn.disabled = true;
        this.elements.pauseBtn.disabled = false;
        this.elements.timerSection.classList.remove('paused');
        this.elements.timerSection.classList.add('running');

        this.state.intervalId = setInterval(() => {
            this.state.timeRemaining--;

            if (this.state.timeRemaining <= 0) {
                this.complete();
            } else {
                this.updateDisplay();
                this.updateProgressRing();
            }
        }, 1000);
    },

    /**
     * Reset the timer
     */
    reset() {
        clearInterval(this.state.intervalId);

        this.state.isRunning = false;
        this.state.isPaused = false;
        this.state.timeRemaining = this.state.totalTime;

        this.elements.startBtn.disabled = false;
        this.elements.pauseBtn.disabled = true;
        this.elements.timerSection.classList.remove('running', 'paused', 'completed');

        this.updateDisplay();
        this.resetProgressRing();
        this.updatePhaseVisuals();
    },

    /**
     * Complete the timer session
     */
    complete() {
        clearInterval(this.state.intervalId);

        this.state.isRunning = false;
        this.state.isPaused = false;

        // Play notification
        if (Storage.getSettings().notificationEnabled) {
            playNotificationBeep(1000, 300);
        }

        // Show notification
        if (Storage.getSettings().notificationAlertEnabled) {
            const message = this.state.currentPhase === 'work' 
                ? '🎉 Work session completed! Time for a break.' 
                : '✅ Break time over. Ready to focus?';
            showNotification('AuraTimer', { body: message });
        }

        // Record session if work phase
        if (this.state.currentPhase === 'work') {
            const duration = this.state.totalTime / 60; // Convert to minutes
            Storage.saveTodaySession(duration);
            Storage.updateFocusStreak();
            
            // Trigger analytics update
            if (typeof Analytics !== 'undefined' && Analytics.refresh) {
                Analytics.refresh();
            }
        }

        // Switch phase
        this.switchPhase();

        // Visual feedback
        this.elements.timerSection.classList.add('completed');
        setTimeout(() => {
            this.elements.timerSection.classList.remove('completed');
        }, 600);

        // Show toast
        if (typeof showToast === 'function') {
            const message = this.state.currentPhase === 'break' 
                ? 'Time to work! Starting new focus session...' 
                : 'Break time! Relax and recharge...';
            showToast(message, 'success');
        }

        // Reset for next session
        this.elements.startBtn.disabled = false;
        this.elements.pauseBtn.disabled = true;
        this.state.timeRemaining = this.state.totalTime;
        this.updateDisplay();
        this.resetProgressRing();
        this.updatePhaseVisuals();
    },

    /**
     * Switch to next phase
     */
    switchPhase() {
        if (this.state.currentPhase === 'work') {
            this.state.sessionsCompleted++;
            
            // Decide break length
            if (this.state.sessionsCompleted % 4 === 0) {
                this.state.currentPhase = 'long-break';
                this.state.totalTime = Storage.getTimerPreferences().long;
            } else {
                this.state.currentPhase = 'break';
                this.state.totalTime = Storage.getTimerPreferences().break;
            }
        } else {
            this.state.currentPhase = 'work';
            this.state.totalTime = Storage.getTimerPreferences().work;
        }

        this.state.timeRemaining = this.state.totalTime;
        this.updatePhaseVisuals();
    },

    /**
     * Set custom duration
     * @param {number} seconds - Duration in seconds
     */
    setDuration(seconds) {
        clearInterval(this.state.intervalId);
        this.state.isRunning = false;
        this.state.isPaused = false;
        this.state.totalTime = seconds;
        this.state.timeRemaining = seconds;
        
        this.elements.startBtn.disabled = false;
        this.elements.pauseBtn.disabled = true;
        
        this.updateDisplay();
        this.resetProgressRing();
    },

    /**
     * Update timer display
     */
    updateDisplay() {
        const formatted = formatTime(this.state.timeRemaining);
        this.elements.timerDisplay.textContent = formatted;
    },

    /**
     * Update phase visuals
     */
    updatePhaseVisuals() {
        const phaseClass = `phase-${this.state.currentPhase.replace('-', '-')}`;
        this.elements.timerSection.classList.remove('phase-work', 'phase-break', 'phase-long-break');
        this.elements.timerSection.classList.add(phaseClass);

        // Update phase indicator text
        const phaseText = {
            'work': '🔴 Work Focus',
            'break': '🟢 Break Time',
            'long-break': '🔵 Long Break'
        };
        this.elements.phaseIndicator.textContent = phaseText[this.state.currentPhase];
    },

    /**
     * Update progress ring
     */
    updateProgressRing() {
        const circle = this.elements.progressRing.querySelector('.progress-ring-circle');
        if (!circle) return;

        const radius = circle.r.baseVal.value;
        const circumference = radius * 2 * Math.PI;
        const strokeDashoffset = circumference - (this.state.timeRemaining / this.state.totalTime) * circumference;

        circle.style.strokeDashoffset = strokeDashoffset;
    },

    /**
     * Reset progress ring
     */
    resetProgressRing() {
        const circle = this.elements.progressRing.querySelector('.progress-ring-circle');
        if (!circle) return;

        const radius = circle.r.baseVal.value;
        const circumference = radius * 2 * Math.PI;
        circle.style.strokeDashoffset = circumference;
    },

    /**
     * Update preset buttons
     * @param {element} activeBtn - Active button
     */
    updatePresetButtons(activeBtn) {
        this.elements.presetBtns.forEach(btn => btn.classList.remove('active'));
        activeBtn.classList.add('active');
    },

    /**
     * Get current state
     * @returns {object} - Current timer state
     */
    getState() {
        return deepClone(this.state);
    },

    /**
     * Get formatted time remaining
     * @returns {string} - Formatted time
     */
    getTimeRemaining() {
        return formatTime(this.state.timeRemaining);
    },

    /**
     * Get formatted time elapsed
     * @returns {string} - Formatted time
     */
    getTimeElapsed() {
        const elapsed = this.state.totalTime - this.state.timeRemaining;
        return formatTime(elapsed);
    }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    Timer.init();
});
