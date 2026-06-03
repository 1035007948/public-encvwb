import type { StatusTransition, RecentOperation } from '@/types'
import { storage, STORAGE_KEYS } from './storage'
import { generateId, getNowStr } from '@/utils'

export const statusTransitionService = {
  async getAll(): Promise<StatusTransition[]> {
    const data = await storage.get<StatusTransition[]>(STORAGE_KEYS.STATUS_TRANSITIONS)
    return data || []
  },

  async getByEntityId(entityId: string): Promise<StatusTransition[]> {
    const all = await this.getAll()
    return all.filter((item) => item.entityId === entityId)
  },

  async create(data: Partial<StatusTransition>): Promise<StatusTransition> {
    const all = await this.getAll()
    const now = getNowStr()
    const newItem: StatusTransition = {
      id: generateId(),
      entityType: data.entityType || 'complaint',
      entityId: data.entityId || '',
      fromStatus: data.fromStatus || '',
      toStatus: data.toStatus || '',
      transitionType: data.transitionType || 'update',
      operator: data.operator || 'system',
      operatorRole: data.operatorRole || '',
      reason: data.reason || '',
      remark: data.remark || '',
      batchNo: data.batchNo || '',
      createdAt: now,
    }
    all.push(newItem)
    await storage.set(STORAGE_KEYS.STATUS_TRANSITIONS, all)
    return newItem
  },
}

export const recentOperationService = {
  async getAll(): Promise<RecentOperation[]> {
    const data = await storage.get<RecentOperation[]>(STORAGE_KEYS.RECENT_OPERATIONS)
    return data || []
  },

  async add(operation: Omit<RecentOperation, 'id' | 'timestamp'>): Promise<RecentOperation> {
    const all = await this.getAll()
    const newItem: RecentOperation = {
      id: generateId(),
      ...operation,
      timestamp: getNowStr(),
    }
    all.unshift(newItem)
    const recent = all.slice(0, 50)
    await storage.set(STORAGE_KEYS.RECENT_OPERATIONS, recent)
    return newItem
  },

  async clear(): Promise<void> {
    await storage.set(STORAGE_KEYS.RECENT_OPERATIONS, [])
  },
}
