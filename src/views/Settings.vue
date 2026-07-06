<script setup>
/**
 * 设置页面
 */
import { useBillStore } from '@/stores/bill'
import { useModalStore } from '@/stores/modal'
import { computed } from 'vue'

const store = useBillStore()
const modal = useModalStore()
const appName = '黑马记账'
const appVersion = '1.0.0'
const totalBills = computed(() => store.bills.length)

// 导出数据
async function exportData() {
  const data = JSON.stringify({
    app: appName,
    version: appVersion,
    exportDate: new Date().toISOString().slice(0, 10),
    bills: store.bills,
    categories: store.categories,
  }, null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `黑马记账备份_${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  modal.show('✅ 数据已导出！')
}

// 清除所有数据
async function clearAll() {
  const ok = await modal.show('⚠️ 确定要清除所有数据吗？\n此操作不可撤销！', { type: 'confirm' })
  if (!ok) return
  try {
    const result = window.db.clearAllData()
    if (!result) {
      throw new Error('清除数据操作失败')
    }
    store.resetState()
    store.loadBills()
    store.loadCategories()
    modal.show('✅ 数据已清除！')
  } catch (err) {
    console.error('清除数据失败:', err)
    modal.show('❌ 清除数据失败: ' + (err.message || err))
  }
}
</script>

<template>
  <div class="page settings-page">
    <div class="settings-container">
      <h2 class="page-title">设置</h2>

      <!-- 关于 -->
      <div class="settings-section">
        <h3 class="section-title">关于</h3>
        <div class="setting-item">
          <span class="setting-label">应用名称</span>
          <span class="setting-value">{{ appName }}</span>
        </div>
        <div class="setting-item">
          <span class="setting-label">版本号</span>
          <span class="setting-value">{{ appVersion }}</span>
        </div>
        <div class="setting-item">
          <span class="setting-label">总账单数</span>
          <span class="setting-value">{{ totalBills }} 条</span>
        </div>
      </div>

      <!-- 数据管理 -->
      <div class="settings-section">
        <h3 class="section-title">数据管理</h3>
        <button class="setting-btn" @click="exportData">
          📤 导出数据（备份）
        </button>
        <button class="setting-btn danger" @click="clearAll">
          🗑️ 清除所有数据
        </button>
      </div>

      <!-- 提示 -->
      <div class="tips-section">
        <h3 class="section-title">使用提示</h3>
        <div class="tip-item">💡 点击左侧导航可以快速切换页面</div>
        <div class="tip-item">💡 在首页可以点击"记一笔"快速记账</div>
        <div class="tip-item">💡 底部可以切换月份查看历史账单</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings-page {
  padding: 24px 32px;
}

.settings-container {
  max-width: 600px;
  margin: 0 auto;
}

.page-title {
  font-size: 22px;
  color: #1a1a2e;
  margin-bottom: 24px;
}

.settings-section {
  background: white;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.section-title {
  font-size: 14px;
  color: #999;
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid #f5f5f5;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-label {
  color: #666;
}

.setting-value {
  color: #333;
  font-weight: 500;
}

.setting-btn {
  width: 100%;
  padding: 12px;
  border: 2px solid #eee;
  border-radius: 10px;
  background: white;
  font-size: 15px;
  cursor: pointer;
  margin-bottom: 8px;
  transition: all 0.2s;
}

.setting-btn:hover {
  border-color: #4CAF50;
  background: #f9fdf9;
}

.setting-btn.danger {
  color: #f44336;
}

.setting-btn.danger:hover {
  border-color: #f44336;
  background: #fff5f5;
}

.tip-item {
  padding: 8px 0;
  color: #888;
  font-size: 14px;
}
</style>
