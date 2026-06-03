import localforage from 'localforage'

localforage.config({
  name: 'NoiseComplaintArchive',
  storeName: 'data',
  description: '环境噪声投诉采样证据归档数据存储',
})

export const storage = {
  async get<T>(key: string): Promise<T | null> {
    return localforage.getItem<T>(key)
  },

  async set<T>(key: string, value: T): Promise<T> {
    return localforage.setItem(key, value)
  },

  async remove(key: string): Promise<void> {
    return localforage.removeItem(key)
  },

  async clear(): Promise<void> {
    return localforage.clear()
  },

  async keys(): Promise<string[]> {
    return localforage.keys()
  },

  async getMultiple<T>(keys: string[]): Promise<Record<string, T>> {
    const result: Record<string, T> = {}
    for (const key of keys) {
      const value = await this.get<T>(key)
      if (value !== null) {
        result[key] = value
      }
    }
    return result
  },

  async setMultiple<T>(items: Record<string, T>): Promise<void> {
    for (const [key, value] of Object.entries(items)) {
      await this.set(key, value)
    }
  },
}

export const STORAGE_KEYS = {
  COMPLAINTS: 'complaints',
  SAMPLING_POINTS: 'sampling_points',
  NOISE_READINGS: 'noise_readings',
  TIME_PERIODS: 'time_periods',
  EVIDENCES: 'evidences',
  RECTIFICATIONS: 'rectifications',
  RETESTS: 'retests',
  STATUS_TRANSITIONS: 'status_transitions',
  RULE_CONFIGS: 'rule_configs',
  ANOMALIES: 'anomalies',
  RECENT_OPERATIONS: 'recent_operations',
  SETTINGS: 'settings',
  FILTER_STATE: 'filter_state',
  DRAFTS: 'drafts',
  BATCH_SELECTION: 'batch_selection',
} as const

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]
