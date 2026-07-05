/* ============================================
   AuraTimer - Utility Functions
   ============================================ */

/**
 * Format seconds into MM:SS format
 * @param {number} seconds - Total seconds
 * @returns {string} - Formatted time string (MM:SS)
 */
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Format seconds into human-readable time (e.g., "2h 45m")
 * @param {number} seconds - Total seconds
 * @returns {string} - Formatted time string
 */
function formatTimeReadable(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
}

/**
 * Get today's date as ISO string key
 * @returns {string} - Date key (YYYY-MM-DD)
 */
function getDateKey() {
    const today = new Date();
    return today.toISOString().split('T')[0];
}

/**
 * Get the day of week (Mon, Tue, etc)
 * @param {Date} date - Date object
 * @returns {string} - Day abbreviation
 */
function getDayOfWeek(date) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[date.getDay()];
}

/**
 * Check if it's a new day
 * @param {string} lastDate - Last date in ISO format
 * @returns {boolean} - True if new day
 */
function isNewDay(lastDate) {
    if (!lastDate) return true;
    return getDateKey() !== lastDate;
}

/**
 * Convert hex color to RGB
 * @param {string} hex - Hex color code (e.g., #FF6B6B)
 * @returns {object} - RGB values {r, g, b}
 */
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

/**
 * Get random color
 * @returns {string} - Random hex color
 */
function getRandomColor() {
    const colors = ['#FF6B6B', '#52B788', '#4ECDC4', '#FFD93D', '#6BCB77'];
    return colors[Math.floor(Math.random() * colors.length)];
}

/**
 * Debounce function
 * @param {function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {function} - Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle function
 * @param {function} func - Function to throttle
 * @param {number} wait - Wait time in milliseconds
 * @returns {function} - Throttled function
 */
function throttle(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            func(...args);
        };
        if (!timeout) {
            timeout = setTimeout(later, wait);
        }
    };
}

/**
 * Clone object deeply
 * @param {object} obj - Object to clone
 * @returns {object} - Cloned object
 */
function deepClone(obj) {
    if (obj === null || typeof obj !== 'object') {
        return obj;
    }
    
    if (obj instanceof Date) {
        return new Date(obj.getTime());
    }
    
    if (obj instanceof Array) {
        return obj.map(item => deepClone(item));
    }
    
    if (obj instanceof Object) {
        const cloned = {};
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                cloned[key] = deepClone(obj[key]);
            }
        }
        return cloned;
    }
}

/**
 * Check if browser supports localStorage
 * @returns {boolean} - True if supported
 */
function isLocalStorageSupported() {
    try {
        const test = '__test__';
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch (e) {
        return false;
    }
}

/**
 * Check if browser supports Web Audio API
 * @returns {boolean} - True if supported
 */
function isAudioSupported() {
    const audio = document.createElement('audio');
    return !!(audio.canPlayType && 
             audio.canPlayType('audio/mpeg') !== '' && 
             audio.canPlayType('audio/wav') !== '');
}

/**
 * Play notification sound (beep)
 * @param {number} frequency - Frequency in Hz
 * @param {number} duration - Duration in milliseconds
 */
function playNotificationBeep(frequency = 800, duration = 200) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration / 1000);
    } catch (e) {
        console.warn('Web Audio API not available:', e);
    }
}

/**
 * Show notification (desktop browser notification)
 * @param {string} title - Notification title
 * @param {object} options - Notification options
 */
function showNotification(title, options = {}) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            icon: '🌅',
            ...options
        });
    }
}

/**
 * Request notification permission
 */
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

/**
 * Get week start date (Monday)
 * @param {Date} date - Reference date
 * @returns {Date} - Week start date
 */
function getWeekStart(date = new Date()) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
}

/**
 * Get week end date (Sunday)
 * @param {Date} date - Reference date
 * @returns {Date} - Week end date
 */
function getWeekEnd(date = new Date()) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? 0 : 7);
    return new Date(d.setDate(diff));
}

/**
 * Get last N days
 * @param {number} days - Number of days
 * @returns {array} - Array of date strings
 */
function getLastNDays(days = 7) {
    const result = [];
    for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        result.push(date.toISOString().split('T')[0]);
    }
    return result;
}

/**
 * Animate element
 * @param {element} element - DOM element
 * @param {string} animationClass - CSS animation class
 * @param {number} duration - Animation duration
 */
function animateElement(element, animationClass, duration = 500) {
    element.classList.add(animationClass);
    setTimeout(() => {
        element.classList.remove(animationClass);
    }, duration);
}

/**
 * Scroll to element smoothly
 * @param {element} element - DOM element
 */
function scrollToElement(element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/**
 * Get elements by data attribute
 * @param {string} attr - Attribute name
 * @param {string} value - Attribute value
 * @returns {array} - Array of matching elements
 */
function getElementsByData(attr, value) {
    return document.querySelectorAll(`[data-${attr}="${value}"]`);
}

/**
 * Check if element is in viewport
 * @param {element} element - DOM element
 * @returns {boolean} - True if visible
 */
function isElementInViewport(element) {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}

/**
 * Copy text to clipboard
 * @param {string} text - Text to copy
 * @returns {promise} - Copy promise
 */
function copyToClipboard(text) {
    if (navigator.clipboard) {
        return navigator.clipboard.writeText(text);
    } else {
        return new Promise((resolve, reject) => {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            document.body.appendChild(textarea);
            textarea.select();
            try {
                document.execCommand('copy');
                document.body.removeChild(textarea);
                resolve();
            } catch (err) {
                document.body.removeChild(textarea);
                reject(err);
            }
        });
    }
}

/**
 * Get URL parameter
 * @param {string} param - Parameter name
 * @returns {string} - Parameter value
 */
function getURLParameter(param) {
    const searchParams = new URLSearchParams(window.location.search);
    return searchParams.get(param);
}

/**
 * Log with timestamp
 * @param {string} message - Message to log
 * @param {string} level - Log level (log, warn, error)
 */
function logWithTimestamp(message, level = 'log') {
    const timestamp = new Date().toLocaleTimeString();
    console[level](`[${timestamp}] ${message}`);
}
