// Scheduled Data Sync for Trade Secrets
// Run this script every hour via cron job or GitHub Actions

import { exec } from 'child_process'
import fs from 'fs'
import path from 'path'

class ScheduledSync {
  constructor() {
    this.logFile = path.join(import.meta.dirname, '..', '..', 'data-sync.log')
    this.isRunning = false
  }

  log(message) {
    const timestamp = new Date().toISOString()
    const logMessage = `[${timestamp}] ${message}\n`

    console.log(message)
    fs.appendFileSync(this.logFile, logMessage)
  }

  async checkIfSyncNeeded() {
    // Check if we synced in the last hour
    if (!fs.existsSync(this.logFile)) {
      return true
    }

    const stats = fs.statSync(this.logFile)
    const lastSync = stats.mtime
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)

    return lastSync < oneHourAgo
  }

  async runSync() {
    if (this.isRunning) {
      this.log('Sync already running, skipping...')
      return
    }

    this.isRunning = true
    this.log('🚀 Starting scheduled data sync...')

    return new Promise((resolve, reject) => {
      exec('npm run sync:data', { cwd: __dirname + '/..' }, (error, stdout, stderr) => {
        if (error) {
          this.log(`❌ Sync failed: ${error.message}`)
          reject(error)
        } else {
          this.log('✅ Sync completed successfully')
          this.log(`Output: ${stdout}`)
          if (stderr) {
            this.log(`Warnings: ${stderr}`)
          }
          resolve({ stdout, stderr })
        }
        this.isRunning = false
      })
    })
  }

  async start() {
    this.log('🔄 Scheduled sync service started')

    // Run initial sync
    try {
      await this.runSync()
    } catch (error) {
      this.log(`Initial sync failed: ${error.message}`)
    }

    // Set up hourly sync
    setInterval(async () => {
      try {
        if (await this.checkIfSyncNeeded()) {
          await this.runSync()
        }
      } catch (error) {
        this.log(`Scheduled sync failed: ${error.message}`)
      }
    }, 60 * 60 * 1000) // Every hour

    // Keep the process alive
    process.on('SIGINT', () => {
      this.log('🛑 Scheduled sync service stopped')
      process.exit(0)
    })

    this.log('⏰ Scheduled sync running every hour')
  }
}

// Start the scheduled sync if this file is run directly
if (import.meta.main) {
  const sync = new ScheduledSync()
  sync.start()
}

export default ScheduledSync
