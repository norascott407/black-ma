/**
 * Modal 弹窗状态管理
 * 用 Promise 包装，支持 await 等待用户确认
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useModalStore = defineStore('modal', () => {
  const visible = ref(false)
  const title = ref('')
  const message = ref('')
  const type = ref('alert')  // 'alert' | 'confirm'
  let _resolve = null

  function show(msg, opts = {}) {
    visible.value = true
    type.value = opts.type || 'alert'
    title.value = opts.title || '黑马记账'
    message.value = msg

    return new Promise((resolve) => {
      _resolve = resolve
    })
  }

  function handleConfirm(result) {
    visible.value = false
    if (_resolve) {
      _resolve(result)
      _resolve = null
    }
  }

  return { visible, title, message, type, show, handleConfirm }
})
