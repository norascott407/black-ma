<script setup>
/**
 * 自定义弹窗组件
 * 替代浏览器 alert/confirm 和 Electron 原生对话框
 */
import { useModalStore } from '@/stores/modal'

const modal = useModalStore()
</script>

<template>
  <Teleport to="body">
    <div v-if="modal.visible" class="modal-overlay" @click.self="handleOverlayClick">
      <div class="modal-box">
        <div class="modal-header">
          <span class="modal-icon">💬</span>
          <span class="modal-title">{{ modal.title }}</span>
        </div>
        <div class="modal-body">
          {{ modal.message }}
        </div>
        <div class="modal-actions">
          <button
            v-if="modal.type === 'confirm'"
            class="modal-btn cancel"
            @click="modal.handleConfirm(false)"
          >
            取消
          </button>
          <button
            class="modal-btn primary"
            @click="modal.handleConfirm(true)"
          >
            {{ modal.type === 'confirm' ? '确定' : '知道了' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-box {
  background: white;
  border-radius: 16px;
  width: 380px;
  max-width: 90vw;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  animation: modal-in 0.2s ease-out;
}

@keyframes modal-in {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.modal-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 20px 24px 0;
}

.modal-icon {
  font-size: 20px;
}

.modal-title {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a2e;
}

.modal-body {
  padding: 16px 24px 24px;
  font-size: 15px;
  color: #555;
  line-height: 1.5;
  white-space: pre-wrap;
}

.modal-actions {
  display: flex;
  gap: 12px;
  padding: 0 24px 20px;
  justify-content: flex-end;
}

.modal-btn {
  padding: 10px 24px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all 0.15s;
  min-width: 80px;
}

.modal-btn.cancel {
  background: #f0f0f0;
  color: #666;
}

.modal-btn.cancel:hover {
  background: #e5e5e5;
}

.modal-btn.primary {
  background: #4CAF50;
  color: white;
}

.modal-btn.primary:hover {
  background: #43a047;
}
</style>
