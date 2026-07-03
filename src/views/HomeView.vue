<script setup>
/**
 * 首页组件
 * 显示今日收支概览和最近账单
 */
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useBillStore } from '@/stores/bill'

const router = useRouter()
const store = useBillStore()

// 今日收入
const todayIncome = computed(() => store.todaySummary.income)
// 今日支出
const todayExpense = computed(() => store.todaySummary.expense)
// 本月结余
const monthBalance = computed(() => store.monthIncome - store.monthExpense)

// 最近5条账单
const recentBills = computed(() => store.bills.slice(0, 5))

function goAdd() {
  router.push('/add')
}

function goList() {
  router.push('/list')
}
</script>

<template>
  <div class="page home-page">
    <!-- 顶部欢迎语 -->
    <div class="welcome-bar">
      <h2 class="welcome-text">你好 👋</h2>
      <p class="welcome-sub">看看你的财务状况吧</p>
    </div>

    <!-- 三个统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card income-card">
        <div class="stat-icon">📥</div>
        <div class="stat-info">
          <span class="stat-label">今日收入</span>
          <span class="stat-value">¥{{ store.formatMoney(todayIncome) }}</span>
        </div>
      </div>
      <div class="stat-card expense-card">
        <div class="stat-icon">📤</div>
        <div class="stat-info">
          <span class="stat-label">今日支出</span>
          <span class="stat-value">¥{{ store.formatMoney(todayExpense) }}</span>
        </div>
      </div>
      <div class="stat-card balance-card">
        <div class="stat-icon">💎</div>
        <div class="stat-info">
          <span class="stat-label">本月结余</span>
          <span class="stat-value">¥{{ store.formatMoney(monthBalance) }}</span>
        </div>
      </div>
    </div>

    <!-- 快速记账按钮 -->
    <button class="quick-add-btn" @click="goAdd">
      <span class="quick-add-icon">+</span>
      <span>记一笔</span>
    </button>

    <!-- 最近账单 -->
    <div class="recent-section">
      <div class="section-header">
        <h3>最近账单</h3>
        <button class="more-btn" @click="goList">查看全部 ›</button>
      </div>
      <div class="bill-list">
        <div v-if="recentBills.length === 0" class="empty-state">
          <div class="empty-icon">📝</div>
          <p>还没有账单记录</p>
          <p class="empty-hint">点击上方按钮开始记账吧</p>
        </div>
        <div
          v-for="bill in recentBills"
          :key="bill.id"
          class="bill-item"
        >
          <div class="bill-left">
            <span class="bill-category">{{ bill.category }}</span>
            <span class="bill-note" v-if="bill.note">{{ bill.note }}</span>
          </div>
          <div class="bill-right">
            <span :class="['bill-amount', bill.type]">
              {{ bill.type === 'income' ? '+' : '-' }}¥{{ store.formatMoney(bill.amount) }}
            </span>
            <span class="bill-date">{{ bill.date }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-page {
  padding: 24px 32px;
  max-width: 800px;
  margin: 0 auto;
}

.welcome-bar {
  margin-bottom: 24px;
}

.welcome-text {
  font-size: 24px;
  color: #1a1a2e;
  font-weight: 600;
}

.welcome-sub {
  color: #888;
  margin-top: 4px;
}

/* 统计卡片 */
.stat-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.stat-icon {
  font-size: 32px;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
}

.income-card .stat-icon { background: #e8f5e9; }
.expense-card .stat-icon { background: #ffebee; }
.balance-card .stat-icon { background: #e3f2fd; }

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 13px;
  color: #999;
}

.stat-value {
  font-size: 20px;
  font-weight: 600;
  color: #1a1a2e;
  margin-top: 2px;
}

/* 快速记账按钮 */
.quick-add-btn {
  width: 100%;
  padding: 16px;
  background: linear-gradient(135deg, #4CAF50, #66BB6A);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 18px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 24px;
  transition: transform 0.2s, box-shadow 0.2s;
}

.quick-add-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(76, 175, 80, 0.3);
}

.quick-add-icon {
  font-size: 24px;
  font-weight: 400;
}

/* 最近账单 */
.recent-section {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-header h3 {
  font-size: 16px;
  color: #333;
}

.more-btn {
  background: none;
  border: none;
  color: #4CAF50;
  cursor: pointer;
  font-size: 14px;
}

.bill-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #ccc;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.empty-hint {
  font-size: 13px;
  color: #ddd;
}

.bill-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f5f5f5;
}

.bill-item:last-child {
  border-bottom: none;
}

.bill-left {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.bill-category {
  font-size: 15px;
  color: #333;
  font-weight: 500;
}

.bill-note {
  font-size: 12px;
  color: #aaa;
}

.bill-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.bill-amount {
  font-size: 15px;
  font-weight: 600;
}

.bill-amount.income { color: #4CAF50; }
.bill-amount.expense { color: #f44336; }

.bill-date {
  font-size: 12px;
  color: #bbb;
}
</style>
