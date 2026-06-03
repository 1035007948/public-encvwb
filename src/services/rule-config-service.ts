import type { RuleConfig, PriorityRule, ComplianceRule, CompletenessRule } from '@/types'
import { storage, STORAGE_KEYS } from './storage'
import { generateId, getNowStr } from '@/utils'

export const ruleConfigService = {
  async getAll(): Promise<RuleConfig[]> {
    const data = await storage.get<RuleConfig[]>(STORAGE_KEYS.RULE_CONFIGS)
    return data || []
  },

  async getById(id: string): Promise<RuleConfig | null> {
    const all = await this.getAll()
    return all.find((item) => item.id === id) || null
  },

  async create(data: Partial<RuleConfig>): Promise<RuleConfig> {
    const all = await this.getAll()
    const now = getNowStr()
    const newItem: RuleConfig = {
      id: generateId(),
      ruleNo: data.ruleNo || '',
      ruleName: data.ruleName || '',
      ruleType: data.ruleType || 'priority',
      description: data.description || '',
      conditions: data.conditions || [],
      actions: data.actions || [],
      isActive: data.isActive ?? true,
      priority: data.priority || 0,
      batchNo: data.batchNo || '',
      createdAt: now,
      updatedAt: now,
      createdBy: data.createdBy || 'system',
      updatedBy: data.updatedBy || 'system',
    }
    all.push(newItem)
    await storage.set(STORAGE_KEYS.RULE_CONFIGS, all)
    return newItem
  },

  async update(id: string, data: Partial<RuleConfig>): Promise<RuleConfig | null> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return null

    const now = getNowStr()
    all[index] = {
      ...all[index],
      ...data,
      updatedAt: now,
    }
    await storage.set(STORAGE_KEYS.RULE_CONFIGS, all)
    return all[index]
  },

  async delete(id: string): Promise<boolean> {
    const all = await this.getAll()
    const index = all.findIndex((item) => item.id === id)
    if (index === -1) return false

    all.splice(index, 1)
    await storage.set(STORAGE_KEYS.RULE_CONFIGS, all)
    return true
  },

  async getActiveRules(): Promise<RuleConfig[]> {
    const all = await this.getAll()
    return all.filter((item) => item.isActive)
  },

  async getRulesByType(ruleType: RuleConfig['ruleType']): Promise<RuleConfig[]> {
    const all = await this.getAll()
    return all.filter((item) => item.ruleType === ruleType && item.isActive)
  },
}

const DEFAULT_PRIORITY_RULE: PriorityRule = {
  id: 'default-priority-rule',
  ruleName: '默认优先级计算规则',
  complaintLevelWeight: 0.35,
  timePeriodWeight: 0.2,
  readingDeviationWeight: 0.2,
  evidenceCompletenessWeight: 0.15,
  thresholds: {
    low: 40,
    medium: 60,
    high: 80,
    critical: 100,
  },
  isActive: true,
  createdAt: getNowStr(),
  updatedAt: getNowStr(),
}

const DEFAULT_COMPLIANCE_RULES: ComplianceRule[] = [
  {
    id: 'daytime-limit',
    ruleName: '昼间噪声限值',
    timePeriodType: 'daytime',
    standardLimit: 65,
    correctionValue: 0,
    tolerance: 3,
    description: '昼间（06:00-22:00）噪声限值为65dB',
    isActive: true,
    createdAt: getNowStr(),
    updatedAt: getNowStr(),
  },
  {
    id: 'nighttime-limit',
    ruleName: '夜间噪声限值',
    timePeriodType: 'nighttime',
    standardLimit: 55,
    correctionValue: 0,
    tolerance: 3,
    description: '夜间（22:00-06:00）噪声限值为55dB',
    isActive: true,
    createdAt: getNowStr(),
    updatedAt: getNowStr(),
  },
]

const DEFAULT_COMPLETENESS_RULE: CompletenessRule = {
  id: 'default-completeness-rule',
  ruleName: '默认证据完整度规则',
  requiredEvidenceTypes: ['photo', 'report'],
  requiredCriticalCount: 1,
  minimumCompleteness: 0.8,
  description: '至少需要照片和报告两种证据，其中至少1项为关键证据',
  isActive: true,
  createdAt: getNowStr(),
  updatedAt: getNowStr(),
}

export const defaultRules = {
  priorityRule: DEFAULT_PRIORITY_RULE,
  complianceRules: DEFAULT_COMPLIANCE_RULES,
  completenessRule: DEFAULT_COMPLETENESS_RULE,
}
