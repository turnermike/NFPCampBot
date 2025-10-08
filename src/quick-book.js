#!/usr/bin/env node

import chalk from 'chalk';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

class QuickBookingHelper {
    constructor() {
        this.baseUrl = 'https://www.onressystems.com/reservations/';
    }

    buildBookingUrl(startDate, endDate, guests = { adults: 2, children: 0, youth: 0, senior: 0 }) {
        const params = new URLSearchParams({
            property: 'north-frontenac-park-lands',
            prodname: 'Long Schooner Lake',
            prodlist: '2800,2801,2802,2803,2804,2805,2806,2807,2808,2809,2810,2811,2812,3812,3813',
            checkin: startDate,
            checkout: endDate,
            adults: guests.adults,
            children: guests.children,
            youth: guests.youth,
            senior: guests.senior,
            campsite: 1
        });

        return `${this.baseUrl}?${params.toString()}`;
    }

    async openBookingPage(startDate, endDate, guests) {
        const url = this.buildBookingUrl(startDate, endDate, guests);
        
        console.log(chalk.blue.bold('🚀 Quick Booking Helper\n'));
        console.log(chalk.yellow(`📅 Opening booking page for ${startDate} to ${endDate}`));
        console.log(chalk.gray(`🔗 URL: ${url}\n`));
        
        try {
            await execAsync(`open "${url}"`);
            console.log(chalk.green('✅ Booking page opened in your default browser'));
            
            console.log(chalk.yellow.bold('\n📋 Booking Tips:'));
            console.log(chalk.cyan('• Have your payment information ready'));
            console.log(chalk.cyan('• Select your preferred campsite quickly'));
            console.log(chalk.cyan('• Double-check dates before confirming'));
            console.log(chalk.cyan('• Complete booking as fast as possible'));
            
        } catch (error) {
            console.error(chalk.red('❌ Failed to open browser:'), error.message);
            console.log(chalk.yellow('🔗 Please manually open this URL:'));
            console.log(chalk.cyan(url));
        }
    }

    generateBookingScript(config) {
        const { target_dates, preferences } = config;
        
        const scriptContent = `#!/bin/bash

# Quick Booking Script for North Frontenac Park Lands
# Generated automatically - customize as needed

echo "🚀 North Frontenac Quick Booking Helper"
echo "======================================="

# Your booking details
START_DATE="${target_dates.start_date}"
END_DATE="${target_dates.end_date}"
ADULTS=${preferences.guests.adults}
CHILDREN=${preferences.guests.children}
YOUTH=${preferences.guests.youth}
SENIOR=${preferences.guests.senior}

# Build the booking URL
BASE_URL="https://www.onressystems.com/reservations/"
PARAMS="property=north-frontenac-park-lands&prodname=Long%20Schooner%20Lake&prodlist=2800,2801,2802,2803,2804,2805,2806,2807,2808,2809,2810,2811,2812,3812,3813"
PARAMS="\\${PARAMS}&checkin=\\${START_DATE}&checkout=\\${END_DATE}"
PARAMS="\\${PARAMS}&adults=\\${ADULTS}&children=\\${CHILDREN}&youth=\\${YOUTH}&senior=\\${SENIOR}&campsite=1"

BOOKING_URL="\\${BASE_URL}?\\${PARAMS}"

echo "📅 Dates: \\${START_DATE} to \\${END_DATE}"
echo "👥 Guests: \\${ADULTS} adults, \\${CHILDREN} children, \\${YOUTH} youth, \\${SENIOR} seniors"
echo ""
echo "🌐 Opening booking page..."
echo "🔗 \\${BOOKING_URL}"
echo ""

# Open the booking page
open "\\${BOOKING_URL}"

echo "✅ Booking page opened in your browser"
echo ""
echo "📋 Quick booking tips:"
echo "• Have payment info ready"
echo "• Select campsite quickly"  
echo "• Double-check dates"
echo "• Complete booking ASAP"
echo ""
echo "🍀 Good luck!"
`;

        return scriptContent;
    }
}

async function main() {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log(chalk.yellow('Usage: node quick-book.js <start-date> <end-date> [adults] [children] [youth] [senior]'));
        console.log(chalk.gray('Example: node quick-book.js 2024-06-15 2024-06-22 2 0 0 0'));
        return;
    }
    
    const [startDate, endDate, adults = 2, children = 0, youth = 0, senior = 0] = args;
    
    const guests = {
        adults: parseInt(adults),
        children: parseInt(children),
        youth: parseInt(youth),
        senior: parseInt(senior)
    };
    
    const helper = new QuickBookingHelper();
    await helper.openBookingPage(startDate, endDate, guests);
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    main().catch(error => {
        console.error(chalk.red.bold('Error:'), error.message);
        process.exit(1);
    });
}

export default QuickBookingHelper;