/**
 * Pinia 状态管理
 * 管理全局的账单数据、分类数据、当前选中月份等
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 导入数据库操作函数
import {
  addBill as dbAddBill,
  updateBill as dbUpdateBill,
  deleteBill as dbDeleteBill,
  getBills as dbGetBills,
  getCount as dbGetCount,
  getMonthSummary as dbGetMonthSummary,
  getCategoryRanking as dbGetCategoryRanking,
  getDailyData as dbGetDailyData,
  getAllCategories as dbGetAllCategories,
  addCategory as dbAddCategory,
  deleteCategory as dbDeleteCategory,
} from '@/utils/db'

export const useBillStore = defineStore('bill', () => {
  // ==================== 状态 ====================
  const bills = ref([])              // 账单列表
  const categories = ref([])         // 分类列表
  const currentMonth = ref(new Date().toISOString().slice(0, 7))  // 当前月份 YYYY-MM
  const loading = ref(false)         // 加载状态
  const dbError = ref(false)         // 数据库是否发生错误

  // ==================== 计算属性 ====================
  // 本月收支汇总（一次 DB 查询，两个 computed 复用）
  const monthSummary = computed(() => {
    try {
      const result = dbGetMonthSummary(currentMonth.value)
      if (result && typeof result === 'object' && result.isDbError) {
        return { incomeTotal: 0, expenseTotal: 0, totalCount: 0 }
      }
      return result
    } catch {
      return { incomeTotal: 0, expenseTotal: 0, totalCount: 0 }
    }
  })

  // 本月总收入
  const monthIncome = computed(() => monthSummary.value.incomeTotal)

  // 本月总支出
  const monthExpense = computed(() => monthSummary.value.expenseTotal)

  // 今日收支
  const todaySummary = computed(() => {
    const todayDate = new Date().toISOString().slice(0, 10)
    const todayBills = bills.value.filter(b => b.date === todayDate)
    let income = 0
    let expense = 0
    todayBills.forEach(b => {
      if (b.type === 'income') income += b.amount
      else expense += b.amount
    })
    return { income, expense }
  })

  // ==================== 方法 ====================

  /**
   * 加载账单列表
   */
  function loadBills(options = {}) {
    loading.value = true
    dbError.value = false
    try {
      const result = dbGetBills({ ...options, month: currentMonth.value })
      if (result && typeof result === 'object' && result.isDbError) {
        throw new Error(result.message || '数据库错误')
      }
      bills.value = Array.isArray(result) ? result : []
    } catch (err) {
      console.error('加载账单失败:', err)
      dbError.value = true
      bills.value = []
    } finally {
      loading.value = false
    }
  }

  /**
   * 加载分类列表
   */
  function loadCategories() {
    try {
      const result = dbGetAllCategories()
      if (result && typeof result === 'object' && result.isDbError) {
        throw new Error(result.message || '数据库错误')
      }
      categories.value = Array.isArray(result) ? result : []
    } catch (err) {
      console.error('加载分类失败:', err)
      dbError.value = true
      categories.value = []
    }
  }

  /**
   * 添加账单
   */
  function addBill(bill) {
    try {
      dbAddBill(bill)
      loadBills()  // 重新加载列表
    } catch (err) {
      console.error('添加账单失败:', err)
      dbError.value = true
      throw err
    }
  }

  /**
   * 更新账单
   */
  function updateBill(id, bill) {
    try {
      dbUpdateBill(id, bill)
      loadBills()
    } catch (err) {
      console.error('更新账单失败:', err)
      dbError.value = true
      throw err
    }
  }

  /**
   * 删除账单
   */
  function deleteBill(id) {
    try {
      dbDeleteBill(id)
      loadBills()
    } catch (err) {
      console.error('删除账单失败:', err)
      dbError.value = true
      throw err
    }
  }

  /**
   * 切换月份
   */
  function switchMonth(month) {
    currentMonth.value = month
    loadBills()
  }

  /**
   * 获取上月月份
   */
  function getLastMonth() {
    const [year, month] = currentMonth.value.split('-').map(Number)
    const prevMonth = month === 1 ? 12 : month - 1
    const prevYear = month === 1 ? year - 1 : year
    return `${prevYear}-${String(prevMonth).padStart(2, '0')}`
  }

  /**
   * 获取下月月份
   */
  function getNextMonth() {
    const [year, month] = currentMonth.value.split('-').map(Number)
    const nextMonth = month === 12 ? 1 : month + 1
    const nextYear = month === 12 ? year + 1 : year
    return `${nextYear}-${String(nextMonth).padStart(2, '0')}`
  }

  /**
   * 格式化金额（保留两位小数，加千分位）
   */
  function formatMoney(amount) {
    return Number(amount).toLocaleString('zh-CN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }

  /**
   * 重置所有状态（清除数据后调用）
   */
  function resetState() {
    bills.value = []
    categories.value = []
    loading.value = false
    dbError.value = false
  }

  return {
    bills,
    categories,
    currentMonth,
    loading,
    dbError,
    monthSummary,
    monthIncome,
    monthExpense,
    todaySummary,
    loadBills,
    loadCategories,
    addBill,
    updateBill,
    deleteBill,
    switchMonth,
    getLastMonth,
    getNextMonth,
    formatMoney,
    resetState,
  }
})
