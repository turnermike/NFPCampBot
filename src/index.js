#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import CampingAvailabilityChecker from './CampingChecker.js';

const program = new Command();

program
    .name('camping-bot')
    .description('North Frontenac Park Lands camping availability checker')
    .version('1.0.0');

program
    .option('-s, --single-check', 'Run a single availability check')
    .option('-c, --continuous', 'Run continuous monitoring (default)')
    .option('--config <path>', 'Path to config file', 'config/settings.json')
    .parse();

const options = program.opts();

async function main() {
    console.log(chalk.blue.bold('\n🏕️  North Frontenac Park Lands Camping Bot\n'));
    
    try {
        const checker = new CampingAvailabilityChecker(options.config);
        await checker.initialize();
        
        if (options.singleCheck) {
            console.log(chalk.yellow('Running single availability check...\n'));
            const found = await checker.runSingleCheck();
            
            if (found) {
                console.log(chalk.green.bold('\n✅ Availability found! Check notifications for details.'));
                process.exit(0);
            } else {
                console.log(chalk.red('\n❌ No availability found for target dates.'));
                process.exit(1);
            }
        } else {
            // Default to continuous monitoring
            console.log(chalk.yellow('Starting continuous monitoring...\n'));
            
            // Handle graceful shutdown
            process.on('SIGINT', () => {
                console.log(chalk.yellow('\n\n🛑 Monitoring stopped by user. Goodbye!'));
                process.exit(0);
            });
            
            await checker.runContinuousMonitoring();
        }
        
    } catch (error) {
        console.error(chalk.red.bold('\n❌ Error:'), error.message);
        process.exit(1);
    }
}

main();