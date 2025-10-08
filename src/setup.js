#!/usr/bin/env node

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import chalk from 'chalk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createSchedulingScript() {
    const scriptContent = `#!/bin/bash

# North Frontenac Camping Bot Scheduler
# This script runs the camping bot at regular intervals

SCRIPT_DIR="$( cd "$( dirname "\${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
BOT_DIR="\${SCRIPT_DIR}"

# Change to bot directory
cd "\${BOT_DIR}"

# Log file for scheduler
LOG_FILE="logs/scheduler.log"
mkdir -p logs

echo "[$(date)] Starting camping bot check..." >> "\${LOG_FILE}"

# Run the bot (single check mode)
npm run check >> "\${LOG_FILE}" 2>&1

# Check if availability was found
if [ $? -eq 0 ]; then
    echo "[$(date)] Availability found!" >> "\${LOG_FILE}"
else
    echo "[$(date)] No availability found" >> "\${LOG_FILE}"
fi

echo "[$(date)] Check completed" >> "\${LOG_FILE}"
`;

    await fs.writeFile(path.join(__dirname, '..', 'schedule.sh'), scriptContent);
    
    // Make script executable
    const { exec } = await import('child_process');
    exec(`chmod +x "${path.join(__dirname, '..', 'schedule.sh')}"`);
    
    console.log(chalk.green('✅ Created scheduling script at schedule.sh'));
}

async function createLaunchAgent() {
    const plistContent = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.camping.bot.checker</string>
    <key>ProgramArguments</key>
    <array>
        <string>${path.join(__dirname, '..', 'schedule.sh')}</string>
    </array>
    <key>WorkingDirectory</key>
    <string>${path.join(__dirname, '..')}</string>
    <key>StartInterval</key>
    <integer>300</integer>
    <key>StandardOutPath</key>
    <string>${path.join(__dirname, '..', 'logs', 'launchd.out')}</string>
    <key>StandardErrorPath</key>
    <string>${path.join(__dirname, '..', 'logs', 'launchd.err')}</string>
</dict>
</plist>`;

    const launchAgentsDir = path.join(process.env.HOME, 'Library', 'LaunchAgents');
    await fs.mkdir(launchAgentsDir, { recursive: true });
    
    const plistPath = path.join(launchAgentsDir, 'com.camping.bot.checker.plist');
    await fs.writeFile(plistPath, plistContent);
    
    console.log(chalk.green('✅ Created macOS Launch Agent'));
    console.log(chalk.yellow('📋 To enable automatic scheduling, run:'));
    console.log(chalk.cyan(`   launchctl load ${plistPath}`));
    console.log(chalk.yellow('📋 To disable automatic scheduling, run:'));
    console.log(chalk.cyan(`   launchctl unload ${plistPath}`));
}

async function createReadme() {
    const readmeContent = `# North Frontenac Park Lands Camping Bot

An automated availability checker for North Frontenac Park Lands camping reservations.

## Features

- ✅ Monitors camping availability for specified dates
- 🔔 Desktop notifications when spots become available
- 🌐 Automatically opens booking page in browser
- 🔊 Plays alert sounds
- 📊 Flexible date searching with configurable ranges
- ⏰ Scheduled monitoring with rate limiting
- 📝 Comprehensive logging

## Quick Start

1. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

2. Run initial setup:
   \`\`\`bash
   npm run setup
   \`\`\`

3. Edit your preferences in \`config/settings.json\`

4. Run a single check:
   \`\`\`bash
   npm run check
   \`\`\`

5. Start continuous monitoring:
   \`\`\`bash
   npm start
   \`\`\`

## Configuration

Edit \`config/settings.json\` to customize:

- **Target dates**: Your preferred camping dates
- **Flexible days**: How many days +/- to search around your target dates
- **Guests**: Number of adults, children, etc.
- **Monitoring**: Check frequency and rate limits
- **Notifications**: Desktop alerts, sounds, browser opening

## Commands

- \`npm start\` - Start continuous monitoring (default)
- \`npm run check\` - Run a single availability check
- \`npm run monitor\` - Start continuous monitoring (explicit)
- \`npm run setup\` - Run initial setup

## Scheduling

For automatic background monitoring:

1. Run setup to create scheduling files:
   \`\`\`bash
   npm run setup
   \`\`\`

2. Enable macOS Launch Agent:
   \`\`\`bash
   launchctl load ~/Library/LaunchAgents/com.camping.bot.checker.plist
   \`\`\`

This will check for availability every 5 minutes automatically.

## Files

- \`src/CampingChecker.js\` - Main checker class
- \`src/index.js\` - CLI interface
- \`config/settings.json\` - Your configuration
- \`logs/\` - Log files
- \`notifications/\` - Saved availability alerts
- \`schedule.sh\` - Scheduling script for automation

## Important Notes

- This tool is for monitoring availability only
- Always book manually through the official website
- Respect the site's terms of service
- Be responsible with check frequency (default: max 10 checks/hour)

## Troubleshooting

- Check \`logs/\` directory for detailed logs
- Ensure config file has valid dates and settings
- Make sure you have an active internet connection
- For scheduling issues, check macOS Console app

## Legal

This tool is for personal use only. Please respect the website's terms of service and use responsibly.
`;

    await fs.writeFile(path.join(__dirname, '..', 'README.md'), readmeContent);
    console.log(chalk.green('✅ Created README.md'));
}

async function main() {
    console.log(chalk.blue.bold('🚀 Setting up North Frontenac Camping Bot\n'));
    
    try {
        await createSchedulingScript();
        await createLaunchAgent();
        await createReadme();
        
        console.log(chalk.green.bold('\n✅ Setup complete!\n'));
        console.log(chalk.yellow('Next steps:'));
        console.log(chalk.cyan('1. npm install'));
        console.log(chalk.cyan('2. Edit config/settings.json with your preferences'));
        console.log(chalk.cyan('3. npm run check (for a single test)'));
        console.log(chalk.cyan('4. npm start (for continuous monitoring)\n'));
        
        console.log(chalk.gray('For automatic scheduling, see the README.md'));
        
    } catch (error) {
        console.error(chalk.red.bold('❌ Setup failed:'), error.message);
        process.exit(1);
    }
}

main();