import Papa from 'papaparse'
import type { ImportResult, ImportError, ImportWarning, FieldMapping } from '@/types'

export function parseCSV<T = Record<string, unknown>>(
  content: string,
  options?: Papa.ParseConfig
): Promise<T[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<T>(content, {
      header: true,
      skipEmptyLines: true,
      ...options,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error(results.errors.map((e) => e.message).join('; ')))
        } else {
          resolve(results.data)
        }
      },
      error: (error) => reject(error),
    })
  })
}

export function exportToCSV<T extends Record<string, unknown>>(
  data: T[],
  fields?: string[]
): string {
  return Papa.unparse(data, {
    columns: fields,
    header: true,
  })
}

export function exportToJSON<T>(data: T, pretty = true): string {
  return pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data)
}

export function parseJSON<T>(content: string): T {
  return JSON.parse(content) as T
}

export function applyFieldMappings(
  row: Record<string, unknown>,
  mappings: FieldMapping[]
): Record<string, unknown> {
  const result: Record<string, unknown> = {}

  for (const mapping of mappings) {
    const value = row[mapping.sourceField]
    if (value !== undefined && value !== null && value !== '') {
      result[mapping.targetField] = transformValue(value, mapping.transform)
    }
  }

  return result
}

function transformValue(
  value: unknown,
  transform?: string
): unknown {
  if (!transform) return value

  switch (transform) {
    case 'number':
      return Number(value)
    case 'string':
      return String(value)
    case 'boolean':
      return Boolean(value)
    case 'date':
      return new Date(value as string).toISOString()
    case 'lowercase':
      return String(value).toLowerCase()
    case 'uppercase':
      return String(value).toUpperCase()
    case 'trim':
      return String(value).trim()
    default:
      return value
  }
}

export function validateImportData(
  data: Record<string, unknown>[],
  mappings: FieldMapping[]
): ImportResult {
  const errors: ImportError[] = []
  const warnings: ImportWarning[] = []
  const validData: Record<string, unknown>[] = []

  for (let i = 0; i < data.length; i++) {
    const row = data[i]
    const rowNumber = i + 2
    let hasError = false

    for (const mapping of mappings) {
      const value = row[mapping.sourceField]

      if (mapping.required && (value === undefined || value === null || value === '')) {
        errors.push({
          row: rowNumber,
          field: mapping.targetField,
          value,
          message: `必填字段"${mapping.description}"不能为空`,
        })
        hasError = true
      }
    }

    if (!hasError) {
      const mappedData = applyFieldMappings(row, mappings)
      validData.push(mappedData)
    }
  }

  return {
    success: errors.length === 0,
    totalRows: data.length,
    successCount: validData.length,
    errorCount: errors.length,
    errors,
    warnings,
    data: validData,
  }
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function downloadCSV(content: string, filename: string): void {
  downloadFile(content, filename, 'text/csv;charset=utf-8')
}

export function downloadJSON(content: string, filename: string): void {
  downloadFile(content, filename, 'application/json;charset=utf-8')
}
