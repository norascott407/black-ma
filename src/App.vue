<script setup>
/**
 * App 根组件
 * 布局：左侧导航栏 + 右侧内容区域
 */
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useBillStore } from '@/stores/bill'
import ModalDialog from '@/components/ModalDialog.vue'

const router = useRouter()
const route = useRoute()
const store = useBillStore()

// 导航菜单配置
const navItems = [
  { path: '/home', label: '🏠 首页', name: 'Home' },
  { path: '/add', label: '➕ 记一笔', name: 'AddBill' },
  { path: '/list', label: '📋 账单', name: 'BillList' },
  { path: '/stats', label: '📊 统计', name: 'Stats' },
  { path: '/settings', label: '⚙️ 设置', name: 'Settings' },
  { path: '/snake', label: '🐍 贪吃蛇', name: 'SnakeGame' },
]

// 当前激活的导航项
const activeNav = ref('Home')

// 监听路由变化，同步高亮
onMounted(() => {
  updateActiveNav()
  // 加载初始数据
  store.loadBills()
  store.loadCategories()
})

router.afterEach((to) => {
  updateActiveNav()
})

function updateActiveNav() {
  const name = route.name?.toString() || ''
  activeNav.value = name
}

// 导航点击处理
function navigate(path) {
  router.push(path)
}
</script>

<template>
  <div class="app-layout">
    <!-- 左侧导航栏 -->
    <aside class="sidebar">
      <!-- Logo 区域 -->
      <div class="sidebar-header">
        <div class="logo">💰</div>
        <h1 class="app-title">黑马记账</h1>
      </div>

      <!-- 导航菜单 -->
      <nav class="sidebar-nav">
        <a
          v-for="item in navItems"
          :key="item.path"
          :class="['nav-item', { active: activeNav === item.name }]"
          @click="navigate(item.path)"
        >
          <span class="nav-icon">{{ item.label.split(' ')[0] }}</span>
          <span class="nav-label">{{ item.label.split(' ').slice(1).join(' ') }}</span>
        </a>
      </nav>

      <!-- 底部月份选择器 -->
      <div class="sidebar-footer">
        <div class="month-nav">
          <button @click="store.switchMonth(store.getLastMonth())" class="month-btn">◀</button>
          <span class="month-text">{{ store.currentMonth }}</span>
          <button @click="store.switchMonth(store.getNextMonth())" class="month-btn">▶</button>
        </div>
      </div>
    </aside>

    <!-- 右侧主内容区 -->
    <main class="main-content">
      <router-view />
    </main>
    <ModalDialog />
  </div>
</template>

<style>
/* 全局布局样式 */
.app-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* 左侧导航栏 */
.sidebar {
  width: 200px;
  background: linear-gradient(180deg, #1a1a2e 0%, #16213e 100%);
  color: white;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.sidebar-header {
  padding: 24px 16px;
  text-align: center;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.logo {
  font-size: 36px;
  margin-bottom: 8px;
}

.app-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.sidebar-nav {
  flex: 1;
  padding: 12px 0;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: rgba(255,255,255,0.7);
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s;
  border-left: 3px solid transparent;
}

.nav-item:hover {
  background: rgba(255,255,255,0.05);
  color: white;
}

.nav-item.active {
  background: rgba(76, 175, 80, 0.15);
  color: #4CAF50;
  border-left-color: #4CAF50;
}

.nav-icon {
  font-size: 18px;
  margin-right: 10px;
}

.sidebar-footer {
  padding: 12px 16px;
  border-top: 1px solid rgba(255,255,255,0.1);
}

.month-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.month-btn {
  background: rgba(255,255,255,0.1);
  border: none;
  color: white;
  width: 28px;
  height: 28px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.month-btn:hover {
  background: rgba(255,255,255,0.2);
}

.month-text {
  font-size: 14px;
  font-weight: 500;
}

/* 右侧主内容区 */
.main-content {
  flex: 1;
  overflow-y: auto;
  background: #f5f7fa;
}
</style>
