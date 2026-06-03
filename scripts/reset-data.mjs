import { dataService } from '../src/services'

async function resetData() {
  console.log('Resetting all data...')
  
  try {
    await dataService.resetAll()
    console.log('All data has been reset successfully!')
  } catch (error) {
    console.error('Failed to reset data:', error)
    process.exit(1)
  }
}

resetData()
