<script setup>
/**
 * 添加/编辑账单页面
 * 支持收入/支出切换、分类选择、金额输入
 */
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useBillStore } from '@/stores/bill'
import { useModalStore } from '@/stores/modal'

const router = useRouter()
const store = useBillStore()
const modal = useModalStore()

// 表单状态
const billType = ref('expense')  // expense=支出, income=收入
const amount = ref('')
const category = ref('')
const note = ref('')
const date = ref(new Date().toISOString().slice(0, 10))

// 当前类型的分类列表
const currentCategories = computed(() =>
  store.categories.filter(c => c.type === billType.value)
)

// 金额格式化显示
const displayAmount = computed(() => {
  if (!amount.value) return ''
  const num = parseFloat(amount.value)
  if (isNaN(num)) return ''
  return num.toFixed(2)
})

// 表单验证
const isFormValid = computed(() => {
  return amount.value && parseFloat(amount.value) > 0 && category.value
})

// 金额输入处理 - 只允许数字和小数点
function onAmountInput(e) {
  let val = e.target.value
  val = val.replace(/[^0-9.]/g, '')
  const parts = val.split('.')
  if (parts.length > 2) {
    val = parts[0] + '.' + parts.slice(1).join('')
  }
  amount.value = val
}

// 分类选择
function selectCat(cat) {
  category.value = cat.name
}

// 提交账单
async function handleSubmit() {
  if (!isFormValid.value) return

  const bill = {
    type: billType.value,
    amount: parseFloat(amount.value),
    category: category.value,
    note: note.value,
    date: date.value,
  }

  try {
    store.addBill(bill)
    // 清空表单
    amount.value = ''
    category.value = ''
    note.value = ''
    await modal.show('✅ 记账成功！')
    router.push('/home')
  } catch (err) {
    modal.show('❌ 记账失败，请检查数据盘空间或权限')
  }
}

onMounted(() => {
  store.loadCategories()
})
</script>

<template>
  <div class="page add-bill-page">
    <div class="add-form">
      <h2 class="form-title">记一笔</h2>

      <!-- 类型切换 -->
      <div class="type-switch">
        <button
          :class="['switch-btn', { active: billType === 'expense' }]"
          @click="billType = 'expense'"
        >
          📤 支出
        </button>
        <button
          :class="['switch-btn', { active: billType === 'income' }]"
          @click="billType = 'income'"
        >
          📥 收入
        </button>
      </div>

      <!-- 金额输入 -->
      <div class="amount-input-wrapper">
        <span class="currency-symbol">¥</span>
        <input
          v-model="amount"
          type="text"
          inputmode="decimal"
          placeholder="0.00"
          class="amount-input"
          @input="onAmountInput"
        />
      </div>
      <div class="amount-display">
        <span class="display-label">{{ billType === 'income' ? '收入' : '支出' }}</span>
        <span class="display-value">¥ {{ displayAmount }}</span>
      </div>

      <!-- 分类选择 -->
      <div class="category-section">
        <h3 class="section-title">分类</h3>
        <div class="category-grid">
          <button
            v-for="cat in currentCategories"
            :key="cat.id"
            :class="['cat-btn', { selected: category === cat.name }]"
            @click="selectCat(cat)"
          >
            <span class="cat-icon">{{ cat.icon }}</span>
            <span class="cat-name">{{ cat.name }}</span>
          </button>
        </div>
      </div>

      <!-- 日期 -->
      <div class="date-section">
        <label class="field-label">日期</label>
        <input v-model="date" type="date" class="date-input" />
      </div>

      <!-- 备注 -->
      <div class="note-section">
        <label class="field-label">备注（可选）</label>
        <input
          v-model="note"
          type="text"
          placeholder="写点什么..."
          class="note-input"
        />
      </div>

      <!-- 提交按钮 -->
      <button
        :class="['submit-btn', { disabled: !isFormValid }]"
        :disabled="!isFormValid"
        @click="handleSubmit"
      >
        保存
      </button>

      <!-- 取消按钮 -->
      <button class="cancel-btn" @click="router.push('/home')">取消</button>
    </div>
  </div>
</template>

<style scoped>
.add-bill-page {
  display: flex;
  justify-content: center;
  padding: 32px;
}

.add-form {
  width: 100%;
  max-width: 500px;
  background: white;
  border-radius: 16px;
  padding: 28px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
}

.form-title {
  font-size: 22px;
  color: #1a1a2e;
  text-align: center;
  margin-bottom: 24px;
}

/* 类型切换 */
.type-switch {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
}

.switch-btn {
  flex: 1;
  padding: 12px;
  border: 2px solid #eee;
  border-radius: 10px;
  background: white;
  font-size: 15px;
  cursor: pointer;
  transition: all 0.2s;
}

.switch-btn.active {
  border-color: #4CAF50;
  background: #e8f5e9;
  color: #4CAF50;
  font-weight: 600;
}

.switch-btn:first-child.active {
  border-color: #f44336;
  background: #ffebee;
  color: #f44336;
}

/* 金额输入 */
.amount-input-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 0;
}

.currency-symbol {
  font-size: 32px;
  color: #333;
  font-weight: 300;
}

.amount-input {
  font-size: 48px;
  font-weight: 300;
  border: none;
  outline: none;
  width: 200px;
  text-align: center;
  color: #333;
  background: transparent;
}

.amount-input::placeholder {
  color: #ddd;
}

.amount-display {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.display-label {
  color: #999;
  font-size: 14px;
}

.display-value {
  font-size: 20px;
  font-weight: 600;
  color: #333;
}

/* 分类 */
.category-section {
  margin-bottom: 20px;
}

.section-title {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
}

.cat-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 12px 4px;
  border: 2px solid #f0f0f0;
  border-radius: 10px;
  background: white;
  cursor: pointer;
  transition: all 0.2s;
}

.cat-btn:hover {
  border-color: #ddd;
  background: #fafafa;
}

.cat-btn.selected {
  border-color: #4CAF50;
  background: #f1f8e9;
}

.cat-icon {
  font-size: 24px;
}

.cat-name {
  font-size: 12px;
  color: #666;
}

/* 日期和备注 */
.date-section, .note-section {
  margin-bottom: 16px;
}

.field-label {
  display: block;
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.date-input, .note-input {
  width: 100%;
  padding: 12px;
  border: 2px solid #eee;
  border-radius: 10px;
  font-size: 15px;
  outline: none;
  transition: border-color 0.2s;
}

.date-input:focus, .note-input:focus {
  border-color: #4CAF50;
}

/* 按钮 */
.submit-btn {
  width: 100%;
  padding: 14px;
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  margin-top: 8px;
  transition: opacity 0.2s;
}

.submit-btn.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.cancel-btn {
  width: 100%;
  padding: 12px;
  background: none;
  border: none;
  color: #999;
  font-size: 14px;
  cursor: pointer;
  margin-top: 8px;
}
</style>
