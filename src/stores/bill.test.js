import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useBillStore } from '@/stores/bill'

// Mock db module
vi.mock('@/utils/db', () => ({
  addBill: vi.fn(),
  updateBill: vi.fn(),
  deleteBill: vi.fn(),
  getBills: vi.fn(),
  getCount: vi.fn(),
  getMonthSummary: vi.fn(),
  getCategoryRanking: vi.fn(),
  getDailyData: vi.fn(),
  getAllCategories: vi.fn(),
  addCategory: vi.fn(),
  deleteCategory: vi.fn(),
}))

import * as dbModule from '@/utils/db'

const mockBills = [
  { id: 1, type: 'expense', amount: 30, category: '餐饮', note: '午餐', date: '2026-07-01' },
  { id: 2, type: 'income', amount: 8000, category: '工资', note: '7月工资', date: '2026-07-01' },
  { id: 3, type: 'expense', amount: 50, category: '交通', note: '', date: '2026-07-02' },
]

const mockSummary = { incomeTotal: 8000, expenseTotal: 80, totalCount: 3 }

describe('bill store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('initial state', () => {
    it('should initialize with empty bills', () => {
      const store = useBillStore()
      expect(store.bills).toEqual([])
    })

    it('should initialize with empty categories', () => {
      const store = useBillStore()
      expect(store.categories).toEqual([])
    })

    it('should initialize currentMonth to current YYYY-MM', () => {
      const store = useBillStore()
      const expected = new Date().toISOString().slice(0, 7)
      expect(store.currentMonth).toBe(expected)
    })

    it('should start with loading false', () => {
      const store = useBillStore()
      expect(store.loading).toBe(false)
    })

    it('should start with dbError false', () => {
      const store = useBillStore()
      expect(store.dbError).toBe(false)
    })
  })

  describe('loadBills', () => {
    it('should populate bills from DB', () => {
      const store = useBillStore()
      vi.mocked(dbModule.getBills).mockReturnValue(mockBills)

      store.loadBills()

      expect(store.bills).toEqual(mockBills)
      expect(dbModule.getBills).toHaveBeenCalled()
    })

    it('should set loading to false after load', () => {
      const store = useBillStore()
      vi.mocked(dbModule.getBills).mockReturnValue(mockBills)

      store.loadBills()
      expect(store.loading).toBe(false)
    })

    it('should pass currentMonth as filter', () => {
      const store = useBillStore()
      vi.mocked(dbModule.getBills).mockReturnValue([])

      store.loadBills()

      expect(dbModule.getBills).toHaveBeenCalledWith(
        expect.objectContaining({ month: store.currentMonth })
      )
    })

    it('should merge custom options with month filter', () => {
      const store = useBillStore()
      vi.mocked(dbModule.getBills).mockReturnValue([])

      store.loadBills({ type: 'expense' })

      expect(dbModule.getBills).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'expense', month: store.currentMonth })
      )
    })

    it('should set dbError to true and bills to [] on DB failure', () => {
      const store = useBillStore()
      vi.mocked(dbModule.getBills).mockImplementation(() => {
        throw new Error('DB connection failed')
      })

      store.loadBills()

      expect(store.dbError).toBe(true)
      expect(store.bills).toEqual([])
    })
  })

  describe('loadCategories', () => {
    it('should populate categories from DB', () => {
      const store = useBillStore()
      const mockCats = [
        { id: 1, type: 'expense', name: '餐饮' },
        { id: 2, type: 'income', name: '工资' },
      ]
      vi.mocked(dbModule.getAllCategories).mockReturnValue(mockCats)

      store.loadCategories()

      expect(store.categories).toEqual(mockCats)
    })

    it('should set dbError on failure', () => {
      const store = useBillStore()
      vi.mocked(dbModule.getAllCategories).mockImplementation(() => {
        throw new Error('DB error')
      })

      store.loadCategories()

      expect(store.dbError).toBe(true)
      expect(store.categories).toEqual([])
    })
  })

  describe('addBill', () => {
    it('should call DB and reload bills', () => {
      const store = useBillStore()
      vi.mocked(dbModule.addBill).mockReturnValue({ changes: 1 })
      vi.mocked(dbModule.getBills).mockReturnValue(mockBills)

      store.addBill({ type: 'expense', amount: 20, category: '餐饮', note: '早餐', date: '2026-07-03' })

      expect(dbModule.addBill).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'expense', amount: 20 })
      )
      expect(store.bills).toEqual(mockBills)
    })

    it('should set dbError and throw on failure', () => {
      const store = useBillStore()
      vi.mocked(dbModule.addBill).mockImplementation(() => {
        throw new Error('DB error')
      })

      expect(() => store.addBill({ type: 'expense', amount: 10, category: '餐饮', note: '', date: '2026-07-03' }))
        .toThrow('DB error')
      expect(store.dbError).toBe(true)
    })
  })

  describe('updateBill', () => {
    it('should call DB and reload bills', () => {
      const store = useBillStore()
      vi.mocked(dbModule.updateBill).mockReturnValue({ changes: 1 })
      vi.mocked(dbModule.getBills).mockReturnValue(mockBills)

      store.updateBill(1, { type: 'expense', amount: 35, category: '餐饮', note: '午餐升级', date: '2026-07-01' })

      expect(dbModule.updateBill).toHaveBeenCalledWith(1, expect.any(Object))
      expect(store.bills).toEqual(mockBills)
    })
  })

  describe('deleteBill', () => {
    it('should call DB and reload bills', () => {
      const store = useBillStore()
      vi.mocked(dbModule.deleteBill).mockReturnValue({ changes: 1 })
      vi.mocked(dbModule.getBills).mockReturnValue(mockBills)

      store.deleteBill(1)

      expect(dbModule.deleteBill).toHaveBeenCalledWith(1)
      expect(store.bills).toEqual(mockBills)
    })
  })

  describe('switchMonth', () => {
    it('should update currentMonth and reload bills', () => {
      const store = useBillStore()
      vi.mocked(dbModule.getBills).mockReturnValue([])

      store.switchMonth('2026-06')

      expect(store.currentMonth).toBe('2026-06')
      expect(dbModule.getBills).toHaveBeenCalledWith(
        expect.objectContaining({ month: '2026-06' })
      )
    })
  })

  describe('monthIncome / monthExpense', () => {
    it('should return incomeTotal from DB summary', () => {
      const store = useBillStore()
      vi.mocked(dbModule.getMonthSummary).mockReturnValue(mockSummary)

      expect(store.monthIncome).toBe(8000)
    })

    it('should return expenseTotal from DB summary', () => {
      const store = useBillStore()
      vi.mocked(dbModule.getMonthSummary).mockReturnValue(mockSummary)

      expect(store.monthExpense).toBe(80)
    })

    it('should return 0 when DB throws', () => {
      const store = useBillStore()
      vi.mocked(dbModule.getMonthSummary).mockImplementation(() => {
        throw new Error('DB error')
      })

      expect(store.monthIncome).toBe(0)
      expect(store.monthExpense).toBe(0)
    })
  })

  describe('todaySummary', () => {
    it('should filter bills by today date', () => {
      const store = useBillStore()
      const today = new Date().toISOString().slice(0, 10)
      store.bills = mockBills.map(b => ({ ...b, date: today }))

      const summary = store.todaySummary
      expect(summary.income).toBe(8000)
      expect(summary.expense).toBe(80)
    })

    it('should return zero when no bills today', () => {
      const store = useBillStore()
      store.bills = []

      const summary = store.todaySummary
      expect(summary.income).toBe(0)
      expect(summary.expense).toBe(0)
    })
  })

  describe('getLastMonth / getNextMonth', () => {
    it('should return previous month', () => {
      const store = useBillStore()
      store.currentMonth = '2026-07'
      expect(store.getLastMonth()).toBe('2026-06')
    })

    it('should handle year boundary for last month', () => {
      const store = useBillStore()
      store.currentMonth = '2026-01'
      expect(store.getLastMonth()).toBe('2025-12')
    })

    it('should return next month', () => {
      const store = useBillStore()
      store.currentMonth = '2026-06'
      expect(store.getNextMonth()).toBe('2026-07')
    })

    it('should handle year boundary for next month', () => {
      const store = useBillStore()
      store.currentMonth = '2025-12'
      expect(store.getNextMonth()).toBe('2026-01')
    })
  })

  describe('formatMoney', () => {
    it('should format integer', () => {
      const store = useBillStore()
      expect(store.formatMoney(1000)).toBe('1,000.00')
    })

    it('should format decimal', () => {
      const store = useBillStore()
      expect(store.formatMoney(1234.5)).toBe('1,234.50')
    })

    it('should format zero', () => {
      const store = useBillStore()
      expect(store.formatMoney(0)).toBe('0.00')
    })

    it('should format with commas for large numbers', () => {
      const store = useBillStore()
      expect(store.formatMoney(1234567.89)).toBe('1,234,567.89')
    })
  })
})
