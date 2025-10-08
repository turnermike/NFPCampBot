# North Frontenac Park Lands Camping Bot 🏕️

An intelligent, automated availability checker for North Frontenac Park Lands camping reservations that monitors the booking system and alerts you the moment your desired camping spots become available.

## ✨ Features

- 🔍 **Smart Monitoring**: Automatically checks camping availability for your target dates
- 📅 **Flexible Date Search**: Searches multiple date combinations around your preferred dates
- ⚡ **Instant Notifications**: Desktop alerts, system sounds, and auto-opens booking page
- 🎯 **Intelligent Filtering**: Respects your preferences (guests, lake, stay duration)
- ⏰ **Rate-Limited Monitoring**: Built-in safeguards to respect the reservation system
- 📊 **Comprehensive Logging**: Detailed logs of all checks and results
- 🚀 **Multiple Run Modes**: Single check for testing, continuous monitoring for camping season

## 🚀 Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Run initial setup**:
   ```bash
   npm run setup
   ```

3. **Edit your preferences** in `config/settings.json`

4. **Run a single check** to test:
   ```bash
   npm run check
   ```

5. **Start continuous monitoring**:
   ```bash
   npm start
   # or
   npm run monitor
   ```

## ⚙️ How It Works

The camping bot works by:

1. **Loading your configuration** from `config/settings.json`
2. **Generating date combinations** based on your target dates and flexibility settings
3. **Making HTTP requests** to the North Frontenac reservation system for each date combination
4. **Parsing the HTML responses** to detect availability
5. **Sending notifications** when availability is found (desktop notifications, sounds, browser)
6. **Logging all results** to the `logs/` directory for review

The bot uses a smart rate-limiting system to avoid overloading the reservation website while still checking frequently enough to catch new openings as they appear.

## 🛠️ Testing Before Your Trip

Testing your camping bot before your actual reservation date is critical to ensure it works when you need it. Here are several ways to test:

### 1. Single Check Test (Recommended)

Run a quick test to verify your setup:

```bash
npm run check
```

This will:
- Test your configuration
- Verify connection to the reservation system
- Check your search parameters
- Show what the bot sees when checking availability

### 2. Test with Known Dates

Temporarily modify your config to test with dates:

- **Past dates**: Will show "Not Available" (good for testing basic functionality)
- **Far future dates**: May show availability (good for testing notifications)

Edit `config/settings.json` to change dates, then run `npm run check`.

### 3. Short Monitoring Test

Test the continuous monitoring mode for a brief period:

```bash
npm run monitor
```

Let it run for a few minutes, then press `Ctrl+C` to stop it. This tests:
- Continuous loop functionality
- Rate limiting
- Logging
- Error handling

### 4. Test Notification System

Your bot has several notification methods you can test:
- **Desktop notifications**: Should pop up on macOS
- **Sound alerts**: Plays system sounds
- **Browser opening**: Simulates opening the booking URL
- **File logging**: Check the `logs/` and `notifications/` directories

### 5. What to Check During Testing

✅ **Success Indicators**:
- Bot starts without errors
- Makes HTTP requests successfully
- Parses HTML responses
- Logs results to files
- Shows clear status messages

❌ **Warning Signs**:
- HTTP timeout errors
- Parsing errors
- No log files created
- Configuration errors

## ⚙️ Configuration Options

Edit `config/settings.json` to customize:

```json
{
  "target_dates": {
    "start_date": "YYYY-MM-DD",  // Your preferred arrival date
    "end_date": "YYYY-MM-DD",    // Your preferred departure date
    "flexible_days": 3           // How many days +/- to search
  },
  "preferences": {
    "lakes": ["Long Schooner Lake"],  // Lake preferences
    "min_nights": 2,                  // Minimum stay duration
    "max_nights": 7,                  // Maximum stay duration
    "guests": {
      "adults": 2,                    // Number of adults
      "children": 0,                  // Number of children
      "youth": 0,                     // Number of youth
      "senior": 0                     // Number of seniors
    }
  },
  "monitoring": {
    "check_interval_minutes": 5,      // How often to check
    "max_checks_per_hour": 10,        // Rate limiting
    "notify_immediately": true        // Stop on first result?
  },
  "notifications": {
    "desktop": true,                  // Desktop notifications
    "email": false,                   // Email notifications (not implemented)
    "webhook": false,                 // Webhook notifications (not implemented)
    "sound": true,                    // Sound alerts
    "open_browser": true              // Auto-open browser
  }
}
```

## 🧰 Available Commands

The camping bot provides several commands for different use cases:

- **`npm start`** - Start continuous monitoring (default)
- **`npm run check`** - Run a single availability check
- **`npm run monitor`** - Start continuous monitoring (explicit)
- **`npm run setup`** - Run initial setup

## 📂 Project Structure

- **`src/CampingChecker.js`** - Main checker class with all the logic
- **`src/index.js`** - CLI interface and command handling
- **`src/setup.js`** - Setup script for initial configuration
- **`src/quick-book.js`** - Utility for quick booking (if implemented)
- **`config/settings.json`** - Your configuration
- **`logs/`** - Log files of all availability checks
- **`notifications/`** - Saved availability alerts

## 📝 Logging

The bot maintains detailed logs:

1. **Check Logs**: Every availability check is logged in `logs/camping_bot_YYYY-MM-DD.log`
2. **Availability Notifications**: When availability is found, details are saved in `notifications/`

These logs are valuable for:
- Debugging issues
- Analyzing patterns in availability
- Confirming the bot is running correctly

## 🔧 Troubleshooting

Common issues and solutions:

1. **Bot fails to connect to reservation system**
   - Check your internet connection
   - Verify the reservation system URL is correct
   - Try running with a longer timeout value

2. **No availability found**
   - Verify your dates (they might be in high demand or past)
   - Try with more flexible dates
   - Check if the reservation system has changed

3. **Notifications not working**
   - Check your macOS notification settings
   - Ensure sound is enabled on your system
   - Verify the notification settings in your config

4. **Rate limiting errors**
   - Reduce `max_checks_per_hour` in your config
   - Increase `check_interval_minutes`

## ⚠️ Important Notes & Disclaimers

### Responsible Use
- **Personal Use Only**: This tool is intended for individual, personal use only
- **Monitoring Only**: This tool only checks availability - it does NOT make reservations
- **Manual Booking Required**: Always complete bookings manually through the official website
- **Rate Limiting**: Respect the built-in rate limits (default: max 10 checks/hour)
- **Terms of Service**: You must comply with the reservation system's terms of service

### Legal Disclaimers
- **No Guarantees**: This bot cannot guarantee you will secure a reservation
- **Site Changes**: The reservation system may change without notice, potentially breaking the bot
- **User Responsibility**: Users are solely responsible for their use of this tool
- **Not Affiliated**: This project is not affiliated with or endorsed by North Frontenac Park Lands
- **Use at Own Risk**: This software is provided "as is" without warranty of any kind

### Ethical Guidelines
- Do not use this tool to gain unfair advantage over other campers
- Do not attempt to circumvent any security measures of the reservation system
- Be considerate of server resources - excessive requests may impact the service for others
- Report any issues or concerns through proper channels

## 📋 Legal

This tool is for personal use only. Please respect the website's terms of service and use responsibly.

## 🙏 Acknowledgments

- Built with Node.js and several awesome npm packages
- Inspired by the love of camping and the frustration of missed reservations
