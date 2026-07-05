# 🌅 AuraTimer - Premium Focus Timer

> A beautifully designed, feature-rich focus timer web application with minimalist aesthetics, soundscape studio, and advanced analytics.

![AuraTimer](https://img.shields.io/badge/Status-Active-brightgreen)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)
![License](https://img.shields.io/badge/License-MIT-green)

## 📸 Features

### 🎨 Aesthetic Minimalist Timer
- **Clean, Modern Design**: Minimalist UI with focus on clarity and usability
- **Smooth Gradient Transitions**: Dynamic background colors that change based on timer phase:
  - 🔴 Work Phase: Red gradient for energy and focus
  - 🟢 Break Phase: Green gradient for relaxation
  - 🔵 Long Break: Blue gradient for deep recovery
- **Large Time Display**: Easy-to-read MM:SS format with shadow effects
- **Visual Progress Indicator**: SVG progress ring for session progress

### 🎵 Integrated Soundscape Studio
- **4 Pre-loaded Soundscapes**:
  - 🎹 Lo-Fi Beats - Soft rhythm for concentration
  - ❄️ White Noise - Ambient noise masking
  - 🌊 Ocean Waves - Natural relaxation
  - 🌧️ Rain Ambience - Calming background
- **Independent Volume Control**: Adjust audio separately from timer
- **Sound Navigation**: Previous/Next buttons for quick switching
- **Auto-Loop**: Seamless audio looping without gaps
- **Optional Auto-Play**: Automatically start audio when timer begins

### 📊 Focus Analytics Board
- **Today's Statistics**:
  - ⏱️ Total focus time in hours and minutes
  - ✅ Sessions completed today
  - 🎯 Focus streak counter (consecutive days)
- **Weekly Progress Chart**: CSS-based bar chart showing:
  - Daily focus minutes for the last 7 days
  - Color-coded bars for visual clarity
  - Interactive hover effects with tooltips
- **Persistent Storage**: All data saved locally via LocalStorage

### ⚙️ Smart Features
- **Pomodoro Cycle**: 25m work → 5m break → 15m long break
- **Customizable Durations**: Adjust timer lengths in settings
- **Keyboard Shortcuts**: Quick commands for power users
- **Browser Notifications**: Alert when sessions complete
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Offline Support**: Fully functional without internet connection

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No installation required!

### Installation

1. **Clone or Download** the project:
```bash
git clone https://github.com/yourusername/auratimer.git
cd auratimer
```

2. **Add Audio Files** (Optional):
   - Place audio files in `assets/sounds/`:
     - `lo-fi-beats.mp3`
     - `white-noise.mp3`
     - `ocean-waves.mp3`
     - `rain.mp3`
   - If audio files are missing, the app will still work (audio features will be disabled)

3. **Open in Browser**:
   - Simply open `index.html` in your preferred web browser
   - Or use a local server: `python -m http.server 8000`

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| **Space** | Start/Pause/Resume timer |
| **R** | Reset timer |
| **S** | Open Settings |
| **Esc** | Close Settings |
| **N** | Next soundscape |
| **P** | Previous soundscape |
| **M** | Mute/Unmute audio |

## 🎮 How to Use

### Basic Timer Usage
1. **Start Session**: Click "Start" button or press Space
2. **Pause**: Click "Pause" to temporarily stop (press Space to resume)
3. **Reset**: Click "Reset" to restart the current session
4. **Quick Presets**: Use preset buttons (25m, 5m, 15m) for quick adjustments

### Audio Control
1. **Select Sound**: Click any soundscape button in the Soundscape Studio
2. **Adjust Volume**: Use the volume slider (0-100%)
3. **Navigate**: Use Previous/Next buttons to cycle through sounds
4. **Play/Pause**: Click the play button or press M

### View Analytics
- **Today's Stats**: See focus time, completed sessions, and streak
- **Weekly Chart**: View last 7 days of productivity
- **Hover for Details**: Hover over chart bars to see exact minutes

### Settings
1. Click ⚙️ Settings button
2. Customize:
   - Timer durations
   - Audio preferences
   - Notification settings
3. Click "Save Settings"

## 📁 Project Structure

```
AuraTimer/
├── index.html              # Main HTML file
├── css/
│   ├── main.css           # Global styles & design system
│   ├── timer.css          # Timer component styles
│   ├── soundscape.css     # Audio player styles
│   ├── analytics.css      # Statistics display styles
│   └── responsive.css     # Mobile/tablet responsive rules
├── js/
│   ├── utils.js           # Helper functions & utilities
│   ├── storage.js         # LocalStorage management
│   ├── timer.js           # Timer logic & controls
│   ├── soundscape.js      # Audio player management
│   ├── analytics.js       # Statistics tracking & display
│   └── app.js             # Main app coordinator
├── assets/
│   ├── sounds/
│   │   ├── lo-fi-beats.mp3
│   │   ├── white-noise.mp3
│   │   ├── ocean-waves.mp3
│   │   └── rain.mp3
│   └── favicon.ico
└── README.md              # This file
```

## 🎨 Design System

### Color Palette
- **Work**: #FF6B6B → #FF8E8E (Red pastel gradient)
- **Break**: #52B788 → #74C69D (Green pastel gradient)
- **Long Break**: #4ECDC4 → #95E1D3 (Blue pastel gradient)
- **Neutral**: #F5F5F5 (Off-white)
- **Text**: #2D3436 (Dark gray)

### Typography
- **Font**: 'Segoe UI', 'Roboto', sans-serif (modern & clean)
- **Timer Display**: 120px bold monospace (desktop)
- **Headings**: 18-24px semi-bold
- **Body**: 14-16px regular

### Responsive Breakpoints
- **Mobile**: 320px - 480px
- **Tablet**: 481px - 768px
- **Desktop**: 769px+

## 💾 Data Storage

All data is stored locally in your browser's LocalStorage:

```javascript
{
  // Timer settings (in seconds)
  "timer_duration_work": 1500,
  "timer_duration_break": 300,
  "timer_duration_long": 900,
  
  // Audio preferences
  "audio_last_sound": "lo-fi",
  "audio_volume": 60,
  "audio_auto_play": true,
  
  // Daily sessions
  "session_2024-01-15": [
    { duration: 25, timestamp: 1705310400000, completed: true },
    ...
  ],
  
  // Focus streak
  "focus_streak": 5,
  "last_streak_date": "2024-01-15",
  
  // App settings
  "notification_enabled": true,
  "theme": "light"
}
```

### Data Export/Import
- Users can export their data as JSON
- Import data from previously exported sessions
- All data remains on user's device (no cloud sync)

## 🔧 Configuration

### Custom Timer Durations
Edit in Settings or modify `Storage.getTimerPreferences()` defaults:
```javascript
// In storage.js
'timer_duration_work': 1500,      // 25 minutes
'timer_duration_break': 300,      // 5 minutes
'timer_duration_long': 900,       // 15 minutes
```

### Audio Files
Replace audio files in `assets/sounds/` with your own:
- Supports: MP3, WAV, OGG
- Recommended: 32-128 kbps bitrate
- Format: Mono or Stereo

## ♿ Accessibility

- ✅ ARIA labels for all interactive elements
- ✅ Keyboard navigation support
- ✅ High contrast color ratios (4.5:1+)
- ✅ Focus indicators for keyboard users
- ✅ Screen reader friendly
- ✅ Reduced motion support (`prefers-reduced-motion`)

## 🌐 Browser Support

| Browser | Support |
|---------|---------|
| Chrome | ✅ 90+ |
| Firefox | ✅ 88+ |
| Safari | ✅ 14+ |
| Edge | ✅ 90+ |
| Opera | ✅ 76+ |

## 📊 Performance

- **Initial Load**: < 1 second
- **Timer Update**: 60 FPS (smooth)
- **Audio Playback**: Zero latency
- **Memory Usage**: < 10MB
- **LocalStorage**: ~5MB max

## 🐛 Troubleshooting

### Audio Not Playing
- Check browser audio permissions
- Verify audio files exist in `assets/sounds/`
- Try a different soundscape
- Check browser console for errors

### Timer Not Counting
- Ensure browser tab is active
- Check that JavaScript is enabled
- Clear browser cache and reload

### Data Not Saving
- Check if LocalStorage is enabled
- Verify browser storage quota
- Try clearing browser data partially

### Layout Issues on Mobile
- Force page refresh (Ctrl+Shift+R or Cmd+Shift+R)
- Check browser zoom level (should be 100%)
- Rotate device to portrait orientation

## 🚀 Future Enhancements

- [ ] Dark mode theme
- [ ] Custom user-uploaded soundscapes
- [ ] Monthly statistics view
- [ ] Share productivity achievements
- [ ] Web app (PWA) installation
- [ ] Multiple timer sessions (queue)
- [ ] Sync across devices (cloud backup)
- [ ] Ambient videos option
- [ ] Pomodoro history export
- [ ] Focus goals & targets

## 📝 License

This project is licensed under the **MIT License** - see [LICENSE](LICENSE) file for details.

## 🤝 Contributing

Contributions are welcome! Please feel free to:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 💬 Support

- 📧 Email: support@auratimer.com
- 🐛 Report bugs on GitHub Issues
- 💡 Suggest features in Discussions

## 🙏 Credits

- **Design Inspiration**: Minimalist design principles
- **Icons**: Unicode emoji
- **Audio**: Creative Commons licensed samples
- **Fonts**: Google Fonts & System Fonts

## 📞 Contact

Created with ❤️ by the AuraTimer Team

- GitHub: [@yourusername](https://github.com/yourusername)
- Website: [auratimer.com](https://auratimer.com)
- Twitter: [@auratimer](https://twitter.com/auratimer)

---

**Made with ❤️ for focused work & productive breaks.**

> "The only way to do great work is to love what you do." - Steve Jobs

Happy focusing! 🚀✨
