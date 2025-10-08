#!/bin/bash

# North Frontenac Camping Bot Scheduler
# This script runs the camping bot at regular intervals

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
BOT_DIR="${SCRIPT_DIR}"

# Change to bot directory
cd "${BOT_DIR}"

# Log file for scheduler
LOG_FILE="logs/scheduler.log"
mkdir -p logs

echo "[$(date)] Starting camping bot check..." >> "${LOG_FILE}"

# Run the bot (single check mode)
npm run check >> "${LOG_FILE}" 2>&1

# Check if availability was found
if [ $? -eq 0 ]; then
    echo "[$(date)] Availability found!" >> "${LOG_FILE}"
else
    echo "[$(date)] No availability found" >> "${LOG_FILE}"
fi

echo "[$(date)] Check completed" >> "${LOG_FILE}"
