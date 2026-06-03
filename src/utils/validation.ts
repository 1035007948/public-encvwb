import { z } from 'zod'
import type { ComplaintStatus } from '@/types'

export const complaintStatusSchema = z.enum([
  'draft',
  'pending_review',
  'pending_supplement',
  'confirmed',
  'archived',
  'rejected',
])

export const complaintLevelSchema = z.enum([
  'level_1',
  'level_2',
  'level_3',
  'level_4',
])

export const priorityLevelSchema = z.enum([
  'low',
  'medium',
  'high',
  'critical',
])

export const complaintSchema = z.object({
  complaintNo: z.string().min(1, '投诉编号不能为空'),
  complaintName: z.string().min(1, '投诉名称不能为空'),
  status: complaintStatusSchema,
  complaintLevel: complaintLevelSchema,
  priority: priorityLevelSchema,
  complainant: z.string().min(1, '投诉人不能为空'),
  complainantContact: z.string().min(1, '投诉人联系方式不能为空'),
  complaintAddress: z.string().min(1, '投诉地址不能为空'),
  complaintContent: z.string().min(1, '投诉内容不能为空'),
  enterpriseName: z.string().min(1, '企业名称不能为空'),
  responsiblePerson: z.string().min(1, '负责人不能为空'),
  reportTime: z.string().min(1, '报告时间不能为空'),
})

export const samplingPointSchema = z.object({
  pointNo: z.string().min(1, '点位编号不能为空'),
  pointName: z.string().min(1, '点位名称不能为空'),
  complaintId: z.string().min(1, '关联投诉单不能为空'),
  address: z.string().min(1, '地址不能为空'),
  responsiblePerson: z.string().min(1, '负责人不能为空'),
})

export const noiseReadingSchema = z.object({
  readingNo: z.string().min(1, '读数编号不能为空'),
  samplingPointId: z.string().min(1, '关联采样点位不能为空'),
  complaintId: z.string().min(1, '关联投诉单不能为空'),
  measurementTime: z.string().min(1, '测量时间不能为空'),
  equivalentSoundLevel: z.number().min(0, '等效声级不能为负数'),
  standardLimit: z.number().min(0, '标准限值不能为负数'),
})

export const evidenceSchema = z.object({
  evidenceNo: z.string().min(1, '证据编号不能为空'),
  evidenceName: z.string().min(1, '证据名称不能为空'),
  complaintId: z.string().min(1, '关联投诉单不能为空'),
  fileName: z.string().min(1, '文件名不能为空'),
  fileSize: z.number().min(0, '文件大小不能为负数'),
})

export const rectificationSchema = z.object({
  rectificationNo: z.string().min(1, '整改编号不能为空'),
  rectificationName: z.string().min(1, '整改名称不能为空'),
  complaintId: z.string().min(1, '关联投诉单不能为空'),
  responsiblePerson: z.string().min(1, '负责人不能为空'),
})

export const retestSchema = z.object({
  retestNo: z.string().min(1, '复测编号不能为空'),
  retestName: z.string().min(1, '复测名称不能为空'),
  complaintId: z.string().min(1, '关联投诉单不能为空'),
  retestTime: z.string().min(1, '复测时间不能为空'),
})

export function validateComplaint(data: unknown) {
  return complaintSchema.safeParse(data)
}

export function validateSamplingPoint(data: unknown) {
  return samplingPointSchema.safeParse(data)
}

export function validateNoiseReading(data: unknown) {
  return noiseReadingSchema.safeParse(data)
}

export function validateEvidence(data: unknown) {
  return evidenceSchema.safeParse(data)
}

export function validateRectification(data: unknown) {
  return rectificationSchema.safeParse(data)
}

export function validateRetest(data: unknown) {
  return retestSchema.safeParse(data)
}

export function canTransitionTo(
  fromStatus: ComplaintStatus,
  toStatus: ComplaintStatus
): boolean {
  const allowedTransitions: Record<ComplaintStatus, ComplaintStatus[]> = {
    draft: ['pending_review', 'pending_supplement', 'confirmed'],
    pending_review: ['confirmed', 'rejected', 'pending_supplement'],
    pending_supplement: ['pending_review', 'confirmed'],
    confirmed: ['archived', 'pending_supplement'],
    archived: [],
    rejected: ['pending_supplement', 'pending_review'],
  }

  return allowedTransitions[fromStatus]?.includes(toStatus) ?? false
}

export function getRequiredFieldsForTransition(
  toStatus: ComplaintStatus
): string[] {
  const requiredFields: Record<ComplaintStatus, string[]> = {
    draft: [],
    pending_review: ['complaintNo', 'complaintName', 'complainant', 'complaintContent'],
    pending_supplement: [],
    confirmed: ['complaintNo', 'complaintName', 'complainant', 'complaintContent', 'responsiblePerson'],
    archived: ['complaintNo', 'complaintName', 'complainant', 'complaintContent', 'responsiblePerson'],
    rejected: [],
  }

  return requiredFields[toStatus] ?? []
}

export function requiresReasonForTransition(
  toStatus: ComplaintStatus
): boolean {
  return toStatus === 'rejected'
}
