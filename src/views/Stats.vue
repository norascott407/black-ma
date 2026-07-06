<script setup>
/**
 * 统计分析页面
 * 使用 ECharts 展示饼图和折线图
 */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import { useBillStore } from '@/stores/bill'

const store = useBillStore()

// 图表引用
const pieChartRef = ref(null)
const lineChartRef = ref(null)
let pieChart = null
let lineChart = null
let handleResize = null

// 当前月份
const currentMonth = computed(() => store.currentMonth)

// 月度统计
const monthSummary = computed(() => {
  const [year, month] = currentMonth.value.split('-').map(Number)
  return store.bills.filter(b => {
    const d = new Date(b.date)
    return d.getFullYear() === year && d.getMonth() + 1 === month
  })
})

const totalIncome = computed(() =>
  monthSummary.value.filter(b => b.type === 'income').reduce((s, b) => s + b.amount, 0)
)
const totalExpense = computed(() =>
  monthSummary.value.filter(b => b.type === 'expense').reduce((s, b) => s + b.amount, 0)
)

// 分类支出数据（用于饼图）
const categoryData = computed(() => {
  const map = {}
  monthSummary.value
    .filter(b => b.type === 'expense')
    .forEach(b => {
      map[b.category] = (map[b.category] || 0) + b.amount
    })
  return Object.entries(map).map(([name, value]) => ({ name, value }))
})

// 每日数据（用于折线图）— 使用 store 提供的 getDailyData 而非内存计算
const dailyData = computed(() => {
  try {
    const data = store.getDailyData(currentMonth.value)
    const dates = []
    const income = []
    const expense = []
    const [year, month] = currentMonth.value.split('-').map(Number)
    const daysInMonth = new Date(year, month, 0).getDate()

    // 补全当月所有日期（包括无数据的日期）
    for (let d = 1; d <= daysInMonth; d++) {
      dates.push(d)
    }

    // 将 DB 返回的数据映射到日期数组
    data.forEach(row => {
      const day = parseInt(row.date.split('-')[2])
      income[day - 1] = parseFloat(row.income) || 0
      expense[day - 1] = parseFloat(row.expense) || 0
    })

    return { dates, income, expense }
  } catch {
    // 降级：如果 DB 查询失败，回退到内存计算
    const income = []
    const expense = []
    const dates = []
    const [year, month] = currentMonth.value.split('-').map(Number)
    const daysInMonth = new Date(year, month, 0).getDate()

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${currentMonth.value}-${String(d).padStart(2, '0')}`
      const dayBills = monthSummary.value.filter(b => b.date === dateStr)
      dates.push(d)
      income.push(dayBills.filter(b => b.type === 'income').reduce((s, b) => s + b.amount, 0))
      expense.push(dayBills.filter(b => b.type === 'expense').reduce((s, b) => s + b.amount, 0))
    }
    return { dates, income, expense }
  }
})

// 初始化饼图
function initPieChart() {
  if (!pieChartRef.value) return
  if (!pieChart) pieChart = echarts.init(pieChartRef.value)

  const option = {
    title: {
      text: '支出分类占比',
      left: 'center',
      textStyle: { color: '#333', fontSize: 15 },
    },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: ¥{c} ({d}%)',
    },
    legend: {
      bottom: 10,
      textStyle: { fontSize: 11 },
    },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['50%', '45%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      data: categoryData.value.length > 0 ? categoryData.value : [{ name: '无数据', value: 0 }],
    }],
  }
  pieChart.setOption(option)
}

// 初始化折线图
function initLineChart() {
  if (!lineChartRef.value) return
  if (!lineChart) lineChart = echarts.init(lineChartRef.value)

  const option = {
    title: {
      text: '每日收支趋势',
      left: 'center',
      textStyle: { color: '#333', fontSize: 15 },
    },
    tooltip: { trigger: 'axis' },
    legend: { data: ['收入', '支出'], top: 30 },
    grid: { left: 50, right: 20, top: 70, bottom: 30 },
    xAxis: {
      type: 'category',
      data: dailyData.value.dates,
      axisLabel: { fontSize: 10 },
    },
    yAxis: { type: 'value' },
    series: [
      {
        name: '收入',
        type: 'line',
        data: dailyData.value.income,
        smooth: true,
        itemStyle: { color: '#4CAF50' },
        areaStyle: { color: 'rgba(76,175,80,0.1)' },
      },
      {
        name: '支出',
        type: 'line',
        data: dailyData.value.expense,
        smooth: true,
        itemStyle: { color: '#f44336' },
        areaStyle: { color: 'rgba(244,67,54,0.1)' },
      },
    ],
  }
  lineChart.setOption(option)
}

onMounted(() => {
  store.loadBills()
  // 延迟初始化确保 DOM 已渲染
  setTimeout(() => {
    initPieChart()
    initLineChart()
  }, 100)

  // 响应式调整
  handleResize = () => {
    pieChart?.resize()
    lineChart?.resize()
  }
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  pieChart?.dispose()
  lineChart?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<template>
  <div class="page stats-page">
    <div class="stats-container">
      <h2 class="page-title">统计分析</h2>

      <!-- 月度总览卡片 -->
      <div class="overview-cards">
        <div class="overview-card income">
          <span class="ov-label">本月收入</span>
          <span class="ov-value">¥{{ store.formatMoney(totalIncome) }}</span>
        </div>
        <div class="overview-card expense">
          <span class="ov-label">本月支出</span>
          <span class="ov-value">¥{{ store.formatMoney(totalExpense) }}</span>
        </div>
        <div class="overview-card balance">
          <span class="ov-label">本月结余</span>
          <span class="ov-value">¥{{ store.formatMoney(totalIncome - totalExpense) }}</span>
        </div>
      </div>

      <!-- 饼图 -->
      <div class="chart-card">
        <h3 class="chart-title">🍩 支出分类占比</h3>
        <div ref="pieChartRef" class="chart-container"></div>
      </div>

      <!-- 折线图 -->
      <div class="chart-card">
        <h3 class="chart-title">📈 每日收支趋势</h3>
        <div ref="lineChartRef" class="chart-container"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stats-page {
  padding: 24px 32px;
}

.stats-container {
  max-width: 800px;
  margin: 0 auto;
}

.page-title {
  font-size: 22px;
  color: #1a1a2e;
  margin-bottom: 20px;
}

.overview-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.overview-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.ov-label {
  display: block;
  font-size: 13px;
  color: #999;
  margin-bottom: 8px;
}

.ov-value {
  font-size: 22px;
  font-weight: 700;
}

.overview-card.income .ov-value { color: #4CAF50; }
.overview-card.expense .ov-value { color: #f44336; }
.overview-card.balance .ov-value { color: #2196F3; }

.chart-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.chart-title {
  font-size: 15px;
  color: #333;
  margin-bottom: 16px;
}

.chart-container {
  width: 100%;
  height: 350px;
}
</style>
