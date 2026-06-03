import { describe, it, expect } from 'vitest'
import { parseCSV, exportToCSV, exportToJSON, applyFieldMappings } from '../src/utils/import-export'
import type { FieldMapping } from '../src/types'

describe('Import/Export Utils', () => {
  describe('parseCSV', () => {
    it('should parse CSV correctly', async () => {
      const csv = `name,value
test1,100
test2,200`
      const result = await parseCSV(csv)
      expect(result).toHaveLength(2)
      expect(result[0].name).toBe('test1')
      expect(result[0].value).toBe('100')
    })
  })

  describe('exportToCSV', () => {
    it('should export to CSV correctly', () => {
      const data = [
        { name: 'test1', value: 100 },
        { name: 'test2', value: 200 },
      ]
      const result = exportToCSV(data)
      expect(result).toContain('name,value')
      expect(result).toContain('test1,100')
    })
  })

  describe('exportToJSON', () => {
    it('should export to JSON correctly', () => {
      const data = { name: 'test', value: 100 }
      const result = exportToJSON(data)
      expect(result).toContain('"name": "test"')
      expect(result).toContain('"value": 100')
    })
  })

  describe('applyFieldMappings', () => {
    it('should apply field mappings correctly', () => {
      const row = { source_name: 'test', source_value: '100' }
      const mappings: FieldMapping[] = [
        { sourceField: 'source_name', targetField: 'name', required: true, description: '名称' },
        { sourceField: 'source_value', targetField: 'value', required: true, description: '值', transform: 'number' },
      ]
      const result = applyFieldMappings(row, mappings)
      expect(result.name).toBe('test')
      expect(result.value).toBe(100)
    })
  })
})
