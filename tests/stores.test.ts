import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useComplaintStore } from '../src/stores/complaint-store'

describe('Complaint Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with empty complaints', () => {
    const store = useComplaintStore()
    expect(store.complaints).toHaveLength(0)
  })

  it('should have correct initial filter', () => {
    const store = useComplaintStore()
    expect(store.filter).toEqual({})
  })

  it('should update filter correctly', () => {
    const store = useComplaintStore()
    store.setFilter({ keyword: 'test' })
    expect(store.filter.keyword).toBe('test')
  })

  it('should clear filter correctly', () => {
    const store = useComplaintStore()
    store.setFilter({ keyword: 'test', status: ['draft'] })
    store.clearFilter()
    expect(store.filter).toEqual({})
  })

  it('should handle selection correctly', () => {
    const store = useComplaintStore()
    store.selectId('1')
    expect(store.selectedIds).toContain('1')
    store.deselectId('1')
    expect(store.selectedIds).not.toContain('1')
  })

  it('should toggle selection correctly', () => {
    const store = useComplaintStore()
    store.toggleSelectId('1')
    expect(store.selectedIds).toContain('1')
    store.toggleSelectId('1')
    expect(store.selectedIds).not.toContain('1')
  })
})
