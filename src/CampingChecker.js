import axios from 'axios';
import * as cheerio from 'cheerio';
import notifier from 'node-notifier';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class CampingAvailabilityChecker {
    constructor(configPath = 'config/settings.json') {
        this.baseUrl = 'https://www.onressystems.com/reservations/';
        this.configPath = configPath;
        this.config = null;
        this.axiosInstance = null;
        this.checkCount = 0;
        this.lastHourReset = Date.now();
        
        this.setupAxios();
    }

    setupAxios() {
        this.axiosInstance = axios.create({
            timeout: 15000, // Shorter timeout for faster failures
            maxRedirects: 2, // Limit redirects
            headers: {
                'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5',
                'Accept-Encoding': 'gzip, deflate',
                'Connection': 'keep-alive',
            }
        });
    }

    async loadConfig() {
        try {
            const configFile = await fs.readFile(this.configPath, 'utf8');
            this.config = JSON.parse(configFile);
            console.log('✅ Config loaded successfully');
        } catch (error) {
            console.log('📝 Creating default configuration...');
            await this.createDefaultConfig();
        }
    }

    async createDefaultConfig() {
        const defaultConfig = {
            target_dates: {
                start_date: "2024-06-15", // YYYY-MM-DD format
                end_date: "2024-06-22",
                flexible_days: 3 // Allow +/- 3 days flexibility
            },
            preferences: {
                lakes: ["Long Schooner Lake"], // Can add more lakes
                min_nights: 2,
                max_nights: 7,
                guests: {
                    adults: 2,
                    children: 0,
                    youth: 0,
                    senior: 0
                }
            },
            monitoring: {
                check_interval_minutes: 5,
                max_checks_per_hour: 10,
                notify_immediately: true
            },
            notifications: {
                desktop: true,
                email: false,
                webhook: false,
                sound: true,
                open_browser: true
            }
        };

        // Ensure config directory exists
        const configDir = path.dirname(this.configPath);
        await fs.mkdir(configDir, { recursive: true });
        
        await fs.writeFile(this.configPath, JSON.stringify(defaultConfig, null, 2));
        this.config = defaultConfig;
        
        console.log(`✅ Default config created at ${this.configPath}`);
        console.log('📝 Edit the config file to customize your preferences');
    }

    buildSearchParams(startDate, endDate) {
        return {
            property: 'north-frontenac-park-lands',
            prodname: 'Long Schooner Lake',
            prodlist: '2800,2801,2802,2803,2804,2805,2806,2807,2808,2809,2810,2811,2812,3812,3813',
            checkin: startDate,
            checkout: endDate,
            adults: this.config.preferences.guests.adults,
            children: this.config.preferences.guests.children,
            youth: this.config.preferences.guests.youth,
            senior: this.config.preferences.guests.senior,
            campsite: 1
        };
    }

    async checkAvailability(startDate, endDate) {
        const params = this.buildSearchParams(startDate, endDate);
        
        try {
            console.log(`🔍 Checking availability from ${startDate} to ${endDate}`);
            
            const response = await this.axiosInstance.get(this.baseUrl, { params });
            
            if (response.status !== 200) {
                throw new Error(`HTTP ${response.status}`);
            }

            // Load HTML with cheerio for better parsing
            const $ = cheerio.load(response.data);
            const content = response.data.toLowerCase();
            
            // Check for availability indicators
            const noAvailabilityIndicators = [
                'no availability',
                'no campsites available',
                'fully booked',
                'all sites reserved',
                'selected dates no availability'
            ];
            
            const availabilityIndicators = [
                'available',
                'book now',
                'select campsite',
                'choose site',
                'reservation'
            ];
            
            const hasNoAvailability = noAvailabilityIndicators.some(indicator => 
                content.includes(indicator)
            );
            
            const hasAvailability = availabilityIndicators.some(indicator => 
                content.includes(indicator)
            ) && !hasNoAvailability;

            // Look for booking form elements
            const hasBookingForm = $('.reservation-form').length > 0 || 
                                 $('input[type="submit"]').length > 0 ||
                                 content.includes('reservation') && content.includes('book');
            
            const result = {
                available: hasAvailability,
                hasBookingForm,
                checkTime: new Date().toISOString(),
                startDate,
                endDate,
                url: response.request.res.responseUrl || this.baseUrl
            };
            
            await this.logResult(result);
            return result;
            
        } catch (error) {
            console.error(`❌ Request failed: ${error.message}`);
            return { 
                available: false, 
                error: error.message,
                startDate,
                endDate,
                checkTime: new Date().toISOString()
            };
        }
    }

    async logResult(result) {
        // Ensure logs directory exists
        const logsDir = path.join(__dirname, '..', 'logs');
        await fs.mkdir(logsDir, { recursive: true });
        
        const logFile = path.join(logsDir, `camping_bot_${new Date().toISOString().split('T')[0]}.log`);
        const logEntry = `[${result.checkTime}] ${result.startDate} to ${result.endDate}: ${result.available ? 'AVAILABLE' : 'Not available'}\n`;
        
        try {
            await fs.appendFile(logFile, logEntry);
        } catch (error) {
            console.error('Failed to write log:', error.message);
        }
    }

    generateDateCombinations() {
        const targetStart = new Date(this.config.target_dates.start_date);
        const targetEnd = new Date(this.config.target_dates.end_date);
        const flexibleDays = this.config.target_dates.flexible_days || 0;
        
        const combinations = [];
        
        // Generate flexible start dates
        for (let startOffset = -flexibleDays; startOffset <= flexibleDays; startOffset++) {
            const adjustedStart = new Date(targetStart);
            adjustedStart.setDate(adjustedStart.getDate() + startOffset);
            
            // Generate flexible end dates
            for (let endOffset = -flexibleDays; endOffset <= flexibleDays; endOffset++) {
                const adjustedEnd = new Date(targetEnd);
                adjustedEnd.setDate(adjustedEnd.getDate() + endOffset);
                
                // Ensure minimum stay requirement
                const nights = Math.ceil((adjustedEnd - adjustedStart) / (1000 * 60 * 60 * 24));
                
                if (nights >= this.config.preferences.min_nights && 
                    nights <= this.config.preferences.max_nights) {
                    combinations.push([
                        adjustedStart.toISOString().split('T')[0],
                        adjustedEnd.toISOString().split('T')[0]
                    ]);
                }
            }
        }
        
        return combinations;
    }

    async sendNotification(availabilityInfo) {
        const message = `🏕️ CAMPING AVAILABILITY FOUND!

📅 Dates: ${availabilityInfo.startDate} to ${availabilityInfo.endDate}
🏞️ Lake: Long Schooner Lake
⏰ Found at: ${new Date(availabilityInfo.checkTime).toLocaleString()}

Book immediately - spots fill fast!`;

        console.log('\n' + '='.repeat(60));
        console.log('🚨 AVAILABILITY ALERT! 🚨');
        console.log(message);
        console.log('='.repeat(60) + '\n');

        // Desktop notification
        if (this.config.notifications.desktop) {
            try {
                notifier.notify({
                    title: '🏕️ Camping Availability Found!',
                    message: `${availabilityInfo.startDate} to ${availabilityInfo.endDate}`,
                    sound: this.config.notifications.sound,
                    wait: true,
                    timeout: 30
                });
            } catch (error) {
                console.error('Failed to send desktop notification:', error.message);
            }
        }

        // Open browser to booking page
        if (this.config.notifications.open_browser && availabilityInfo.url) {
            try {
                const { exec } = await import('child_process');
                exec(`open "${availabilityInfo.url}"`);
                console.log('🌐 Opened booking page in browser');
            } catch (error) {
                console.error('Failed to open browser:', error.message);
            }
        }

        // Play system sound (macOS)
        if (this.config.notifications.sound) {
            try {
                const { exec } = await import('child_process');
                // Play alert sound multiple times
                for (let i = 0; i < 3; i++) {
                    exec('afplay /System/Library/Sounds/Glass.aiff');
                    await new Promise(resolve => setTimeout(resolve, 500));
                }
            } catch (error) {
                console.error('Failed to play sound:', error.message);
            }
        }

        // Save notification to file
        const notificationsDir = path.join(__dirname, '..', 'notifications');
        await fs.mkdir(notificationsDir, { recursive: true });
        
        const notificationFile = path.join(
            notificationsDir, 
            `availability_${new Date().toISOString().replace(/[:.]/g, '-')}.json`
        );
        
        try {
            await fs.writeFile(notificationFile, JSON.stringify(availabilityInfo, null, 2));
        } catch (error) {
            console.error('Failed to save notification:', error.message);
        }
    }

    async runSingleCheck() {
        console.log('🚀 Running single availability check...');
        const dateCombinations = this.generateDateCombinations();
        let foundAvailability = false;
        
        console.log(`📅 Checking ${dateCombinations.length} date combinations`);
        
        for (const [startDate, endDate] of dateCombinations) {
            const result = await this.checkAvailability(startDate, endDate);
            
            if (result.available) {
                await this.sendNotification(result);
                foundAvailability = true;
                
                if (this.config.monitoring.notify_immediately) {
                    break; // Stop checking other dates if we found availability
                }
            }
            
            // Minimal delay between checks for aggressive monitoring
            await new Promise(resolve => setTimeout(resolve, 500));
        }
        
        return foundAvailability;
    }

    async runContinuousMonitoring() {
        console.log('🔄 Starting continuous camping availability monitoring...');
        console.log(`📅 Monitoring for dates around ${this.config.target_dates.start_date} to ${this.config.target_dates.end_date}`);
        console.log(`⏱️  Check interval: ${this.config.monitoring.check_interval_minutes} minutes`);
        console.log(`🔢 Max checks per hour: ${this.config.monitoring.max_checks_per_hour}`);
        console.log('🛑 Press Ctrl+C to stop monitoring\n');
        
        const checkInterval = this.config.monitoring.check_interval_minutes * 60 * 1000;
        const maxChecks = this.config.monitoring.max_checks_per_hour;
        
        while (true) {
            try {
                // Reset check count every hour
                const now = Date.now();
                if (now - this.lastHourReset >= 3600000) { // 1 hour
                    this.checkCount = 0;
                    this.lastHourReset = now;
                    console.log('🔄 Hourly check count reset');
                }
                
                if (this.checkCount >= maxChecks) {
                    console.log(`⏸️  Reached maximum checks per hour (${maxChecks}). Waiting 1 hour...`);
                    await new Promise(resolve => setTimeout(resolve, 3600000)); // Wait 1 hour
                    continue;
                }
                
                const found = await this.runSingleCheck();
                this.checkCount++;
                
                if (found) {
                    console.log('✅ Availability found! Continuing to monitor for additional spots...');
                } else {
                    console.log(`❌ No availability found (Check ${this.checkCount}/${maxChecks})`);
                }
                
                const nextCheckTime = new Date(Date.now() + checkInterval).toLocaleTimeString();
                console.log(`⏰ Next check at: ${nextCheckTime}\n`);
                
                await new Promise(resolve => setTimeout(resolve, checkInterval));
                
            } catch (error) {
                console.error('❌ Error in monitoring loop:', error.message);
                console.log('⏳ Waiting 10 seconds before retrying...');
                await new Promise(resolve => setTimeout(resolve, 10000)); // Wait 10 seconds
            }
        }
    }

    async initialize() {
        await this.loadConfig();
        console.log(`🎯 Target dates: ${this.config.target_dates.start_date} to ${this.config.target_dates.end_date}`);
        console.log(`🎪 Flexible days: ±${this.config.target_dates.flexible_days}`);
        console.log(`👥 Guests: ${this.config.preferences.guests.adults} adults, ${this.config.preferences.guests.children} children`);
        console.log(`🏞️  Lake: ${this.config.preferences.lakes[0]}\n`);
    }
}

export default CampingAvailabilityChecker;