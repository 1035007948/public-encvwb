import { storage, STORAGE_KEYS } from './storage'
import type { DashboardMetrics } from '@/types'
import { complaintService } from './complaint-service'
import { samplingPointService } from './sampling-point-service'
import { evidenceService } from './evidence-service'
import { rectificationService } from './rectification-service'
import { retestService } from './retest-service'
import { anomalyService } from './anomaly-service'

export * from './storage'
export * from './complaint-service'
export * from './sampling-point-service'
export * from './noise-reading-service'
export * from './evidence-service'
export * from './rectification-service'
export * from './retest-service'
export * from './anomaly-service'
export * from './transition-service'
export * from './rule-config-service'

export const dataService = {
  async initializeSeed(seedData: {
    complaints?: unknown[]
    samplingPoints?: unknown[]
    noiseReadings?: unknown[]
    evidences?: unknown[]
    rectifications?: unknown[]
    retests?: unknown[]
    anomalies?: unknown[]
    ruleConfigs?: unknown[]
  }): Promise<void> {
    if (seedData.complaints) {
      await storage.set(STORAGE_KEYS.COMPLAINTS, seedData.complaints)
    }
    if (seedData.samplingPoints) {
      await storage.set(STORAGE_KEYS.SAMPLING_POINTS, seedData.samplingPoints)
    }
    if (seedData.noiseReadings) {
      await storage.set(STORAGE_KEYS.NOISE_READINGS, seedData.noiseReadings)
    }
    if (seedData.evidences) {
      await storage.set(STORAGE_KEYS.EVIDENCES, seedData.evidences)
    }
    if (seedData.rectifications) {
      await storage.set(STORAGE_KEYS.RECTIFICATIONS, seedData.rectifications)
    }
    if (seedData.retests) {
      await storage.set(STORAGE_KEYS.RETESTS, seedData.retests)
    }
    if (seedData.anomalies) {
      await storage.set(STORAGE_KEYS.ANOMALIES, seedData.anomalies)
    }
    if (seedData.ruleConfigs) {
      await storage.set(STORAGE_KEYS.RULE_CONFIGS, seedData.ruleConfigs)
    }
  },

  async resetAll(): Promise<void> {
    await storage.clear()
  },

  async exportAll(): Promise<Record<string, unknown>> {
    const keys = await storage.keys()
    const result: Record<string, unknown> = {}
    for (const key of keys) {
      const value = await storage.get(key)
      if (value !== null) {
        result[key] = value
      }
    }
    return result
  },

  async importAll(data: Record<string, unknown>): Promise<void> {
    for (const [key, value] of Object.entries(data)) {
      await storage.set(key, value)
    }
  },

  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const complaints = await complaintService.getAll()
    const samplingPoints = await samplingPointService.getAll()
    const evidences = await evidenceService.getAll()
    const rectifications = await rectificationService.getAll()
    const retests = await retestService.getAll()
    const anomalies = await anomalyService.getAll()

    const pendingComplaints = complaints.filter(
      (c) => c.status === 'draft' || c.status === 'pending_review' || c.status === 'pending_supplement'
    ).length
    const completedComplaints = complaints.filter(
      (c) => c.status === 'confirmed' || c.status === 'archived'
    ).length

    const verifiedEvidences = evidences.filter((e) => e.verificationStatus === 'verified').length
    const evidenceCompleteness = evidences.length > 0 ? verifiedEvidences / evidences.length : 0

    const completedRectifications = rectifications.filter(
      (r) => r.status === 'completed' || r.status === 'verified'
    ).length
    const rectificationCloseRate = rectifications.length > 0
      ? completedRectifications / rectifications.length
      : 0

    const passedRetests = retests.filter((r) => r.status === 'passed').length
    const retestPassRate = retests.length > 0 ? passedRetests / retests.length : 0

    const criticalAnomalies = anomalies.filter(
      (a) => a.severity === 'critical' || a.priority === 'critical'
    ).length

    return {
      totalComplaints: complaints.length,
      pendingComplaints,
      completedComplaints,
      totalSamplingPoints: samplingPoints.length,
      totalEvidence: evidences.length,
      evidenceCompleteness,
      rectificationCloseRate,
      retestPassRate,
      anomalyCount: anomalies.length,
      criticalAnomalyCount: criticalAnomalies,
    }
  },
}
