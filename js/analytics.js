/* ============================================
   AuraTimer - Analytics & Statistics Module
   ============================================ */

const Analytics = {
    // DOM Elements
    elements: {
        totalFocusTime: null,
        sessionsCompleted: null,
        focusStreak: null,
        chartBars: null
    },

    /**
     * Initialize Analytics module
     */
    init() {
        this.cacheElements();
        this.refresh();
    },

    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements.totalFocusTime = document.getElementById('totalFocusTime');
        this.elements.sessionsCompleted = document.getElementById('sessionsCompleted');
        this.elements.focusStreak = document.getElementById('focusStreak');
        this.elements.chartBars = document.getElementById('chartBars');
    },

    /**
     * Refresh all analytics displays
     */
    refresh() {
        Storage.resetDailyIfNeeded();
        this.updateTodayStats();
        this.updateWeeklyChart();
    },

    /**
     * Update today's statistics display
     */
    updateTodayStats() {
        const totalMinutes = Storage.getTodayTotalMinutes();
        const sessionsCount = Storage.getTodaySessionsCount();
        const focusStreak = Storage.getFocusStreak();

        // Format and display total focus time
        const totalTime = formatTimeReadable(totalMinutes * 60);
        this.elements.totalFocusTime.textContent = totalTime;

        // Display sessions count
        this.elements.sessionsCompleted.textContent = `${sessionsCount}`;

        // Display focus streak
        const streakText = focusStreak === 1 ? '1 day' : `${focusStreak} days`;
        this.elements.focusStreak.textContent = streakText;

        // Add update animation
        this.addUpdateAnimation(this.elements.totalFocusTime);
        this.addUpdateAnimation(this.elements.sessionsCompleted);
    },

    /**
     * Update weekly chart
     */
    updateWeeklyChart() {
        const weeklyData = this.getWeeklyData();
        this.renderChart(weeklyData);
    },

    /**
     * Get weekly data (last 7 days)
     * @returns {array} - Weekly data array
     */
    getWeeklyData() {
        const historicalData = Storage.getHistoricalData(7);
        const days = getLastNDays(7);
        
        const data = days.map(date => {
            const historical = historicalData.find(h => h.date === date);
            return {
                date,
                minutes: historical ? historical.minutes : 0,
                dayOfWeek: getDayOfWeek(new Date(date))
            };
        });

        return data;
    },

    /**
     * Render chart
     * @param {array} weeklyData - Weekly data
     */
    renderChart(weeklyData) {
        if (!this.elements.chartBars) return;

        // Find max value for scaling
        const maxMinutes = Math.max(...weeklyData.map(d => d.minutes), 100);

        // Clear existing bars
        this.elements.chartBars.innerHTML = '';

        // Create bars for each day
        weeklyData.forEach((day, index) => {
            const percentage = (day.minutes / maxMinutes) * 100;
            
            const barGroup = document.createElement('div');
            barGroup.className = 'chart-bar-group';

            const bar = document.createElement('div');
            bar.className = 'chart-bar';
            bar.style.height = `${Math.max(percentage, 5)}%`; // Minimum 5% height
            bar.setAttribute('data-value', `${day.minutes}m`);

            const label = document.createElement('span');
            label.className = 'chart-label';
            label.textContent = day.dayOfWeek;

            barGroup.appendChild(bar);
            barGroup.appendChild(label);
            this.elements.chartBars.appendChild(barGroup);

            // Stagger animation
            setTimeout(() => {
                bar.classList.add('new-data');
            }, index * 100);
        });

        // Save to storage
        Storage.saveWeeklyData(weeklyData);
    },

    /**
     * Add update animation to element
     * @param {element} element - DOM element
     */
    addUpdateAnimation(element) {
        element.classList.remove('updated');
        // Trigger reflow to restart animation
        void element.offsetWidth;
        element.classList.add('updated');
    },

    /**
     * Get today's stats
     * @returns {object} - Today's statistics
     */
    getTodayStats() {
        return {
            totalMinutes: Storage.getTodayTotalMinutes(),
            sessionsCount: Storage.getTodaySessionsCount(),
            focusStreak: Storage.getFocusStreak(),
            date: getDateKey()
        };
    },

    /**
     * Get weekly stats
     * @returns {array} - Weekly statistics
     */
    getWeeklyStats() {
        return this.getWeeklyData();
    },

    /**
     * Get monthly stats
     * @returns {array} - Monthly statistics
     */
    getMonthlyStats() {
        return Storage.getHistoricalData(30);
    },

    /**
     * Get statistics summary
     * @returns {object} - Summary statistics
     */
    getSummary() {
        const todayStats = this.getTodayStats();
        const weeklyStats = this.getWeeklyStats();
        const monthlyStats = this.getMonthlyStats();

        const weeklyTotal = weeklyStats.reduce((sum, day) => sum + day.minutes, 0);
        const monthlyTotal = monthlyStats.reduce((sum, day) => sum + day.minutes, 0);

        return {
            today: todayStats,
            weeklyTotal,
            weeklyAverage: Math.round(weeklyTotal / 7),
            monthlyTotal,
            monthlyAverage: Math.round(monthlyTotal / 30),
            focusStreak: todayStats.focusStreak
        };
    },

    /**
     * Export analytics data
     * @returns {string} - JSON string
     */
    exportData() {
        const data = {
            today: this.getTodayStats(),
            weekly: this.getWeeklyStats(),
            monthly: this.getMonthlyStats(),
            summary: this.getSummary(),
            exportDate: new Date().toISOString()
        };
        return JSON.stringify(data, null, 2);
    },

    /**
     * Clear all analytics data
     */
    clearAllData() {
        if (confirm('Are you sure you want to clear all analytics data? This cannot be undone.')) {
            Storage.clearAllData();
            this.refresh();
            if (typeof showToast === 'function') {
                showToast('All data cleared successfully', 'info');
            }
        }
    }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    Analytics.init();
});
