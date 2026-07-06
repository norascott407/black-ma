import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { useBillStore } from '@/stores/bill'
import HomeView from '@/views/HomeView.vue'

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useRoute: () => ({ name: 'Home', params: {}, query: {} }),
}))

describe('HomeView', () => {
  let store
  let wrapper

  beforeEach(() => {
    const pinia = createPinia()
    setActivePinia(pinia)
    store = useBillStore()
    wrapper = mount(HomeView, {
      global: { plugins: [pinia] },
    })
  })

  afterEach(() => wrapper.unmount())

  it('renders the welcome bar', () => {
    expect(wrapper.text()).toContain('你好')
  })

  it('renders stat cards', () => {
    expect(wrapper.text()).toContain('今日收入')
    expect(wrapper.text()).toContain('今日支出')
    expect(wrapper.text()).toContain('本月结余')
  })

  it('renders quick add button', () => {
    const btn = wrapper.find('.quick-add-btn')
    expect(btn.exists()).toBe(true)
    expect(btn.text()).toContain('记一笔')
  })

  it('shows empty state when no bills', () => {
    expect(wrapper.text()).toContain('还没有账单记录')
  })

  it('displays recent bills when available', () => {
    store.bills = [
      { id: 1, type: 'expense', amount: 30, category: '餐饮', note: '午餐', date: '2026-07-01' },
      { id: 2, type: 'income', amount: 8000, category: '工资', note: '', date: '2026-07-01' },
    ]
    // Pinia stores are reactive, so $forceUpdate is not needed
    // Just wait for next tick
    wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('餐饮')
    expect(wrapper.text()).toContain('午餐')
  })

  it('slices to max 5 recent bills', () => {
    store.bills = Array.from({ length: 10 }, (_, i) => ({
      id: i + 1, type: 'expense', amount: 10, category: '餐饮', note: '', date: '2026-07-01',
    }))

    expect(wrapper.findAll('.bill-item').length).toBe(5)
  })

  it('shows income amount with + prefix', () => {
    store.bills = [{ id: 1, type: 'income', amount: 8000, category: '工资', note: '', date: '2026-07-01' }]
    expect(wrapper.text()).toContain('+')
  })

  it('shows expense amount with - prefix', () => {
    store.bills = [{ id: 1, type: 'expense', amount: 30, category: '餐饮', note: '', date: '2026-07-01' }]
    expect(wrapper.text()).toContain('-')
  })

  it('renders bill date', () => {
    store.bills = [{ id: 1, type: 'expense', amount: 30, category: '餐饮', note: '', date: '2026-07-01' }]
    expect(wrapper.text()).toContain('2026-07-01')
  })
})
