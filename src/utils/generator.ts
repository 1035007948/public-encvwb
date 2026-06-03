import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'

export function generateId(): string {
  return uuidv4()
}

export function generateComplaintNo(): string {
  const date = dayjs().format('YYYYMMDD')
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0')
  return `TS${date}${random}`
}

export function generateSamplingPointNo(complaintNo: string, index: number): string {
  return `${complaintNo}-CY${(index + 1).toString().padStart(2, '0')}`
}

export function generateNoiseReadingNo(pointNo: string, index: number): string {
  return `${pointNo}-RD${(index + 1).toString().padStart(2, '0')}`
}

export function generateEvidenceNo(complaintNo: string, index: number): string {
  return `${complaintNo}-ZJ${(index + 1).toString().padStart(2, '0')}`
}

export function generateRectificationNo(complaintNo: string, index: number): string {
  return `${complaintNo}-ZG${(index + 1).toString().padStart(2, '0')}`
}

export function generateRetestNo(complaintNo: string, index: number): string {
  return `${complaintNo}-FC${(index + 1).toString().padStart(2, '0')}`
}

export function generateAnomalyNo(): string {
  const date = dayjs().format('YYYYMMDD')
  const random = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0')
  return `YC${date}${random}`
}

export function generateBatchNo(): string {
  return dayjs().format('YYYYMMDD-HHmmss')
}

export function generateRuleNo(): string {
  const date = dayjs().format('YYYYMMDD')
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0')
  return `GZ${date}${random}`
}

export function generateTimePeriodNo(): string {
  const date = dayjs().format('YYYYMMDD')
  const random = Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0')
  return `SD${date}${random}`
}
