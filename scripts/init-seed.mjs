import { dataService } from '../src/services'
import { seedData } from '../src/data/seed'

async function initSeed() {
  console.log('Initializing seed data...')
  
  try {
    await dataService.initializeSeed(seedData)
    console.log('Seed data initialized successfully!')
    console.log('Summary:')
    console.log(`  - Complaints: ${seedData.complaints.length}`)
    console.log(`  - Sampling Points: ${seedData.samplingPoints.length}`)
    console.log(`  - Noise Readings: ${seedData.noiseReadings.length}`)
    console.log(`  - Evidences: ${seedData.evidences.length}`)
    console.log(`  - Rectifications: ${seedData.rectifications.length}`)
    console.log(`  - Retests: ${seedData.retests.length}`)
    console.log(`  - Anomalies: ${seedData.anomalies.length}`)
  } catch (error) {
    console.error('Failed to initialize seed data:', error)
    process.exit(1)
  }
}

initSeed()
