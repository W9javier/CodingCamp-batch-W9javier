/* ============================================
   AuraTimer - LocalStorage Manager
   ============================================ */

const Storage = {
    /**
     * Check if localStorage is available
     */
    isAvailable() {
        return isLocalStorageSupported();
    },

    /**
     * Initialize storage with default values
     */
    initialize() {
        if (!this.isAvailable()) {
            console.warn('LocalStorage not available, using in-memory storage');
            return;
        }

        const defaults = {
            // Timer preferences
            'timer_duration_work': 1500,      // 25 minutes
            'timer_duration_break': 300,      // 5 minutes
            'timer_duration_long': 900,       // 15 minutes
            
            // Audio preferences
            'audio_last_sound': 'lo-fi',
            'audio_volume': 60,
            'audio_auto_play': true,
            
            // App settings
            'theme': 'light',
            'notification_enabled': true,
            'notification_alert_enabled': true,
            'first_time_user': true,
            
            // Data tracking
            'last_date': getDateKey(),
            'focus_streak': 0,
            'last_streak_date': null,
        };

        // Only set defaults if not already set
        for (const [key, value] of Object.entries(defaults)) {
            if (!this.getData(key)) {
                this.saveData(key, value);
            }
        }
    },

    /**
     * Save data to localStorage
     * @param {string} key - Data key
     * @param {*} value - Data value
     */
    saveData(key, value) {
        if (!this.isAvailable()) {
            return;
        }

        try {
            const serialized = JSON.stringify(value);
            localStorage.setItem(key, serialized);
        } catch (e) {
            console.error(`Failed to save data: ${key}`, e);
            if (e.name === 'QuotaExceededError') {
                console.warn('LocalStorage quota exceeded');
            }
        }
    },

    /**
     * Get data from localStorage
     * @param {string} key - Data key
     * @returns {*} - Data value or null
     */
    getData(key) {
        if (!this.isAvailable()) {
            return null;
        }

        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : null;
        } catch (e) {
            console.error(`Failed to retrieve data: ${key}`, e);
            return null;
        }
    },

    /**
     * Remove data from localStorage
     * @param {string} key - Data key
     */
    removeData(key) {
        if (!this.isAvailable()) {
            return;
        }

        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.error(`Failed to remove data: ${key}`, e);
        }
    },

    /**
     * Clear all data from localStorage
     */
    clearAllData() {
        if (!this.isAvailable()) {
            return;
        }

        try {
            localStorage.clear();
            this.initialize();
        } catch (e) {
            console.error('Failed to clear storage', e);
        }
    },

    /**
     * Get all keys in localStorage
     * @returns {array} - Array of keys
     */
    getAllKeys() {
        if (!this.isAvailable()) {
            return [];
        }

        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
            keys.push(localStorage.key(i));
        }
        return keys;
    },

    /**
     * Get storage size (approximate)
     * @returns {number} - Size in bytes
     */
    getStorageSize() {
        let size = 0;
        if (!this.isAvailable()) {
            return size;
        }

        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                size += localStorage[key].length + key.length;
            }
        }
        return size;
    },

    /**
     * Export all data as JSON
     * @returns {string} - JSON string
     */
    exportData() {
        const data = {};
        this.getAllKeys().forEach(key => {
            data[key] = this.getData(key);
        });
        return JSON.stringify(data, null, 2);
    },

    /**
     * Import data from JSON
     * @param {string} jsonData - JSON string
     */
    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            for (const [key, value] of Object.entries(data)) {
                this.saveData(key, value);
            }
            return true;
        } catch (e) {
            console.error('Failed to import data:', e);
            return false;
        }
    },

    /**
     * Save today's session data
     * @param {number} minutes - Minutes of focus
     */
    saveTodaySession(minutes) {
        const today = getDateKey();
        const key = `session_${today}`;
        const sessions = this.getData(key) || [];
        
        sessions.push({
            duration: minutes,
            timestamp: Date.now(),
            completed: true
        });
        
        this.saveData(key, sessions);
    },

    /**
     * Get today's total focus minutes
     * @returns {number} - Total minutes
     */
    getTodayTotalMinutes() {
        const today = getDateKey();
        const key = `session_${today}`;
        const sessions = this.getData(key) || [];
        
        return sessions.reduce((total, session) => total + session.duration, 0);
    },

    /**
     * Get today's completed sessions count
     * @returns {number} - Session count
     */
    getTodaySessionsCount() {
        const today = getDateKey();
        const key = `session_${today}`;
        const sessions = this.getData(key) || [];
        
        return sessions.filter(session => session.completed).length;
    },

    /**
     * Save weekly statistics
     * @param {array} weeklyData - Weekly data array
     */
    saveWeeklyData(weeklyData) {
        this.saveData('weekly_data', weeklyData);
    },

    /**
     * Get weekly statistics
     * @returns {array} - Weekly data array
     */
    getWeeklyData() {
        return this.getData('weekly_data') || [];
    },

    /**
     * Update focus streak
     * @returns {number} - Current streak
     */
    updateFocusStreak() {
        const today = getDateKey();
        const lastDate = this.getData('last_streak_date');
        let streak = this.getData('focus_streak') || 0;
        
        if (!lastDate) {
            // First time
            streak = 1;
        } else if (lastDate === today) {
            // Same day, no change
            return streak;
        } else {
            // Check if yesterday
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayKey = yesterday.toISOString().split('T')[0];
            
            if (lastDate === yesterdayKey) {
                // Consecutive day
                streak += 1;
            } else {
                // Streak broken
                streak = 1;
            }
        }
        
        this.saveData('focus_streak', streak);
        this.saveData('last_streak_date', today);
        
        return streak;
    },

    /**
     * Get focus streak
     * @returns {number} - Current streak
     */
    getFocusStreak() {
        return this.getData('focus_streak') || 0;
    },

    /**
     * Reset daily data if new day
     */
    resetDailyIfNeeded() {
        const lastDate = this.getData('last_date');
        const today = getDateKey();
        
        if (lastDate !== today) {
            this.saveData('last_date', today);
            // Note: We don't clear session data, just track date change
        }
    },

    /**
     * Get historical data
     * @param {number} days - Number of days to retrieve
     * @returns {array} - Historical data
     */
    getHistoricalData(days = 30) {
        const data = [];
        const dates = getLastNDays(days);
        
        dates.forEach(date => {
            const key = `session_${date}`;
            const sessions = this.getData(key) || [];
            const minutes = sessions.reduce((total, session) => total + session.duration, 0);
            
            data.push({
                date,
                minutes,
                sessionCount: sessions.filter(s => s.completed).length
            });
        });
        
        return data;
    },

    /**
     * Save timer preferences
     * @param {object} preferences - Timer preferences
     */
    saveTimerPreferences(preferences) {
        if (preferences.work) {
            this.saveData('timer_duration_work', preferences.work);
        }
        if (preferences.break) {
            this.saveData('timer_duration_break', preferences.break);
        }
        if (preferences.long) {
            this.saveData('timer_duration_long', preferences.long);
        }
    },

    /**
     * Get timer preferences
     * @returns {object} - Timer preferences
     */
    getTimerPreferences() {
        return {
            work: this.getData('timer_duration_work') || 1500,
            break: this.getData('timer_duration_break') || 300,
            long: this.getData('timer_duration_long') || 900
        };
    },

    /**
     * Save audio preferences
     * @param {object} preferences - Audio preferences
     */
    saveAudioPreferences(preferences) {
        if (preferences.sound) {
            this.saveData('audio_last_sound', preferences.sound);
        }
        if (preferences.volume !== undefined) {
            this.saveData('audio_volume', preferences.volume);
        }
        if (preferences.autoPlay !== undefined) {
            this.saveData('audio_auto_play', preferences.autoPlay);
        }
    },

    /**
     * Get audio preferences
     * @returns {object} - Audio preferences
     */
    getAudioPreferences() {
        return {
            sound: this.getData('audio_last_sound') || 'lo-fi',
            volume: this.getData('audio_volume') || 60,
            autoPlay: this.getData('audio_auto_play') !== false
        };
    },

    /**
     * Save general settings
     * @param {object} settings - App settings
     */
    saveSettings(settings) {
        if (settings.theme) {
            this.saveData('theme', settings.theme);
        }
        if (settings.notificationEnabled !== undefined) {
            this.saveData('notification_enabled', settings.notificationEnabled);
        }
        if (settings.notificationAlertEnabled !== undefined) {
            this.saveData('notification_alert_enabled', settings.notificationAlertEnabled);
        }
    },

    /**
     * Get general settings
     * @returns {object} - App settings
     */
    getSettings() {
        return {
            theme: this.getData('theme') || 'light',
            notificationEnabled: this.getData('notification_enabled') !== false,
            notificationAlertEnabled: this.getData('notification_alert_enabled') !== false
        };
    }
};

// Initialize storage when page loads
document.addEventListener('DOMContentLoaded', () => {
    Storage.initialize();
});
