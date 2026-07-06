<script setup>
/**
 * 账单列表页面
 * 按日期分组展示账单，支持类型筛选
 */
import { computed, ref } from 'vue'
import { useBillStore } from '@/stores/bill'

const store = useBillStore()

// 筛选条件（使用本地 ref，避免非响应式 store._filterType）
const filterType = ref('all')

// 过滤后的账单
const filteredBills = computed(() => {
  if (filterType.value === 'all') return store.bills
  return store.bills.filter(b => b.type === filterType.value)
})

// 按日期分组
const groupedBills = computed(() => {
  const groups = {}
  filteredBills.value.forEach(bill => {
    if (!groups[bill.date]) groups[bill.date] = []
    groups[bill.date].push(bill)
  })
  return groups
})

// 计算各组的合计
function groupTotal(bills) {
  let income = 0
  let expense = 0
  bills.forEach(b => {
    if (b.type === 'income') income += b.amount
    else expense += b.amount
  })
  return { income, expense }
}

function getTypeLabel(type) {
  return type === 'income' ? '收入' : '支出'
}

function getTypeColor(type) {
  return type === 'income' ? '#4CAF50' : '#f44336'
}
</script>

<template>
  <div class="page bill-list-page">
    <div class="list-container">
      <h2 class="page-title">账单明细</h2>

      <!-- 筛选标签 -->
      <div class="filter-tabs">
        <button
          :class="['tab-btn', { active: filterType === 'all' }]"
          @click="filterType = 'all'"
        >
          全部
        </button>
        <button
          :class="['tab-btn', { active: filterType === 'expense' }]"
          @click="filterType = 'expense'"
        >
          支出
        </button>
        <button
          :class="['tab-btn', { active: filterType === 'income' }]"
          @click="filterType = 'income'"
        >
          收入
        </button>
      </div>

      <!-- 账单列表 -->
      <div class="bill-group-list">
        <div
          v-for="(bills, date) in groupedBills"
          :key="date"
          class="date-group"
        >
          <!-- 日期头部 -->
          <div class="date-header">
            <span class="date-text">{{ date }}</span>
            <span class="date-total">
              收入 ¥{{ store.formatMoney(groupTotal(bills).income) }}
              · 支出 ¥{{ store.formatMoney(groupTotal(bills).expense) }}
            </span>
          </div>

          <!-- 账单条目 -->
          <div
            v-for="bill in bills"
            :key="bill.id"
            class="bill-item"
          >
            <div class="bill-left">
              <span class="bill-cat">{{ bill.category }}</span>
              <span class="bill-note" v-if="bill.note">{{ bill.note }}</span>
            </div>
            <div class="bill-right">
              <span :class="['bill-amount', bill.type]">
                {{ bill.type === 'income' ? '+' : '-' }}¥{{ store.formatMoney(bill.amount) }}
              </span>
            </div>
          </div>
        </div>

        <!-- 空状态 -->
        <div v-if="Object.keys(groupedBills).length === 0" class="empty-state">
          <div class="empty-icon">📋</div>
          <p>暂无账单记录</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bill-list-page {
  padding: 24px 32px;
}

.list-container {
  max-width: 700px;
  margin: 0 auto;
}

.page-title {
  font-size: 22px;
  color: #1a1a2e;
  margin-bottom: 16px;
}

/* 筛选标签 */
.filter-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}

.tab-btn {
  padding: 8px 20px;
  border: 2px solid #eee;
  border-radius: 20px;
  background: white;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.tab-btn.active {
  border-color: #4CAF50;
  background: #e8f5e9;
  color: #4CAF50;
  font-weight: 600;
}

/* 日期分组 */
.date-group {
  margin-bottom: 8px;
}

.date-header {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 13px;
  color: #999;
}

.date-text {
  font-weight: 500;
  color: #666;
}

.bill-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  background: white;
  border-radius: 10px;
  margin-bottom: 6px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.04);
}

.bill-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.bill-cat {
  font-size: 15px;
  color: #333;
  font-weight: 500;
}

.bill-note {
  font-size: 12px;
  color: #bbb;
}

.bill-amount {
  font-size: 16px;
  font-weight: 600;
}

.bill-amount.income { color: #4CAF50; }
.bill-amount.expense { color: #f44336; }

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #ccc;
}

.empty-icon {
  font-size: 56px;
  margin-bottom: 12px;
}
</style>
