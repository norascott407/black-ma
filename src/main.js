/**
 * Vue 应用入口文件
 * 创建 Vue 应用实例，挂载路由和状态管理
 */
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

const app = createApp(App)

// 注册 Pinia 状态管理
app.use(createPinia())
// 注册路由
app.use(router)
// 挂载到 DOM
app.mount('#app')
