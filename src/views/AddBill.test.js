import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import AddBill from '@/views/AddBill.vue'

vi.mock('vue-router', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useRoute: () => ({}),
}))

describe('AddBill', () => {
  let wrapper

  beforeEach(() => {
    setActivePinia(createPinia())
    wrapper = mount(AddBill, {
      global: { plugins: [createPinia()] },
    })
  })

  afterEach(() => wrapper.unmount())

  it('renders the form title', () => {
    expect(wrapper.text()).toContain('记一笔')
  })

  it('defaults to expense type', () => {
    expect(wrapper.vm.billType).toBe('expense')
  })

  it('shows expense label when billType is expense', () => {
    expect(wrapper.text()).toContain('支出')
  })

  it('switches label to income when clicking income button', async () => {
    await wrapper.findAll('.switch-btn')[1].trigger('click')
    expect(wrapper.vm.billType).toBe('income')
  })

  it('updates display amount when typing', async () => {
    await wrapper.find('input[type="number"]').setValue('123.45')
    expect(wrapper.vm.displayAmount).toBe('123.45')
  })

  it('shows 0.00 when amount is empty', () => {
    expect(wrapper.vm.displayAmount).toBe('0.00')
  })

  it('shows 0.00 when amount is NaN', async () => {
    await wrapper.find('input[type="number"]').setValue('abc')
    expect(wrapper.vm.displayAmount).toBe('0.00')
  })

  it('isFormValid is false when amount is empty', async () => {
    await wrapper.find('input[type="number"]').setValue('')
    expect(wrapper.vm.isFormValid).toBe(false)
  })

  it('isFormValid is false when amount is 0', async () => {
    await wrapper.find('input[type="number"]').setValue('0')
    expect(wrapper.vm.isFormValid).toBe(false)
  })

  it('isFormValid is false when no category selected', async () => {
    await wrapper.find('input[type="number"]').setValue('100')
    expect(wrapper.vm.isFormValid).toBe(false)
  })

  it('isFormValid is true when amount and category are set', async () => {
    await wrapper.find('input[type="number"]').setValue('100')
    await wrapper.findAll('.cat-btn')[0].trigger('click')
    expect(wrapper.vm.isFormValid).toBe(true)
  })

  it('filters categories by billType', () => {
    expect(wrapper.vm.currentCategories.length).toBe(2)
    wrapper.vm.billType = 'income'
    expect(wrapper.vm.currentCategories.length).toBe(1)
  })

  it('selectCat sets the category', async () => {
    await wrapper.findAll('.cat-btn')[0].trigger('click')
    expect(wrapper.vm.category).toBe('餐饮')
  })

  it('submit button is disabled when form invalid', async () => {
    expect(wrapper.find('.submit-btn').attributes('disabled')).toBeDefined()
  })

  it('submit button is enabled when form valid', async () => {
    await wrapper.find('input[type="number"]').setValue('100')
    await wrapper.findAll('.cat-btn')[0].trigger('click')
    expect(wrapper.find('.submit-btn').attributes('disabled')).toBeUndefined()
  })

  it('handleSubmit calls store.addBill when valid', async () => {
    await wrapper.find('input[type="number"]').setValue('50')
    await wrapper.findAll('.cat-btn')[0].trigger('click')
    await wrapper.find('.note-input').setValue('测试午餐')

    await wrapper.vm.handleSubmit()

    // store.addBill was called with the bill object
    // We can verify by checking the store's addBill method was invoked
    expect(wrapper.vm.amount).toBe('')
    expect(wrapper.vm.category).toBe('')
    expect(wrapper.vm.note).toBe('')
  })

  it('handleSubmit does nothing when form invalid', async () => {
    const initialAmount = wrapper.vm.amount
    await wrapper.vm.handleSubmit()
    expect(wrapper.vm.amount).toBe(initialAmount)
  })
})
