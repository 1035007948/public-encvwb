import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import StatusBadge from '../src/components/StatusBadge.vue'

describe('StatusBadge', () => {
  it('should render with correct label', () => {
    const wrapper = mount(StatusBadge, {
      props: {
        status: 'draft',
      },
      global: {
        plugins: [createTestingPinia()],
      },
    })
    expect(wrapper.text()).toContain('草稿')
  })

  it('should render with different statuses', () => {
    const statuses = ['pending_review', 'confirmed', 'rejected', 'archived'] as const
    for (const status of statuses) {
      const wrapper = mount(StatusBadge, {
        props: { status },
        global: {
          plugins: [createTestingPinia()],
        },
      })
      expect(wrapper.find('.el-tag').exists()).toBe(true)
    }
  })
})
