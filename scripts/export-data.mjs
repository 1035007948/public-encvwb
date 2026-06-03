import { dataService } from '../src/services'
import { exportToJSON } from '../src/utils'
import fs from 'fs'

async function exportData() {
  console.log('Exporting data...')
  
  try {
    const data = await dataService.exportAll()
    const json = exportToJSON(data, true)
    const filename = `noise-archive-export-${new Date().toISOString().replace(/[:.]/g, '-')}.json`
    
    fs.writeFileSync(filename, json, 'utf-8')
    console.log(`Data exported to ${filename}`)
  } catch (error) {
    console.error('Failed to export data:', error)
    process.exit(1)
  }
}

exportData()
