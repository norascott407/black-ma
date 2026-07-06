/**
 * 路由配置
 * 定义应用的页面跳转规则
 */
import { createRouter, createWebHashHistory } from 'vue-router'

// 路由表：每个路由对应一个页面组件
const routes = [
  {
    path: '/',
    redirect: '/home',  // 默认跳转到首页
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/HomeView.vue'),  // 懒加载
    meta: { title: '首页' },
  },
  {
    path: '/add',
    name: 'AddBill',
    component: () => import('@/views/AddBill.vue'),
    meta: { title: '记一笔' },
  },
  {
    path: '/list',
    name: 'BillList',
    component: () => import('@/views/BillList.vue'),
    meta: { title: '账单明细' },
  },
  {
    path: '/stats',
    name: 'Stats',
    component: () => import('@/views/Stats.vue'),
    meta: { title: '统计分析' },
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/views/Settings.vue'),
    meta: { title: '设置' },
  },
  {
    path: '/snake',
    name: 'SnakeGame',
    component: () => import('@/views/SnakeGame.vue'),
    meta: { title: '贪吃蛇' },
  },
]

const router = createRouter({
  history: createWebHashHistory(),  // Hash 模式，Electron 中更稳定
  routes,
})

export default router
