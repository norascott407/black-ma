<script setup>
/**
 * SnakeGame.vue - 贪吃蛇游戏
 * 使用 Canvas 绘制游戏画面
 * 方向键/WASD 控制蛇的移动方向
 */
import { ref, onMounted, onUnmounted, nextTick } from 'vue'

const canvasRef = ref(null)
const canvasWidth = 400
const canvasHeight = 400
const gridSize = 20 // 每个格子的大小
const gridCount = canvasWidth / gridSize // 格子数量 (20x20)

// 游戏状态
const snake = ref([{ x: 10, y: 10 }]) // 蛇身数组，第一个元素是蛇头
const direction = ref({ x: 0, y: -1 }) // 初始方向：向上
const food = ref({ x: 5, y: 5 }) // 食物位置
const score = ref(0) // 当前分数
const highScore = ref(0) // 最高分数
const gameRunning = ref(false) // 游戏是否正在运行
const gameOver = ref(false) // 游戏是否结束
const speed = ref(200) // 移动速度（毫秒），越小越快

// 方向变更队列：防止快速按键导致蛇头原地回头
// 每帧只消费一个待处理的方向
let pendingDirection = null

// 键盘事件处理
function handleKeyDown(e) {
  // 如果游戏没开始，按任意方向键开始
  if (!gameRunning.value && !gameOver.value) {
    startGame()
    return
  }

  // 游戏结束后按空格重新开始
  if (gameOver.value && e.code === 'Space') {
    restartGame()
    return
  }

  if (!gameRunning.value) return

  // 根据按键改变方向（不能直接掉头）
  // 使用 pendingDirection 缓冲，防止快速按键导致蛇头回头自杀
  let newDir = null
  switch (e.code) {
    case 'ArrowUp':
    case 'KeyW':
      if (direction.value.y !== 1) newDir = { x: 0, y: -1 }
      break
    case 'ArrowDown':
    case 'KeyS':
      if (direction.value.y !== -1) newDir = { x: 0, y: 1 }
      break
    case 'ArrowLeft':
    case 'KeyA':
      if (direction.value.x !== 1) newDir = { x: -1, y: 0 }
      break
    case 'ArrowRight':
    case 'KeyD':
      if (direction.value.x !== -1) newDir = { x: 1, y: 0 }
      break
  }
  // 只在 pendingDirection 为空时才写入（防止按键过快堆积）
  if (newDir && !pendingDirection) {
    pendingDirection = newDir
  }
}

// 开始游戏
function startGame() {
  // 先清除旧的定时器
  if (gameInterval) clearInterval(gameInterval)

  gameRunning.value = true
  gameOver.value = false
  snake.value = [{ x: 10, y: 10 }]
  direction.value = { x: 0, y: -1 }
  pendingDirection = null // 清除待处理方向
  score.value = 0
  speed.value = 200
  placeFood()

  // 启动游戏循环，每 speed 毫秒移动一次
  gameInterval = setInterval(gameLoop, speed.value)
}

// 重新开始
function restartGame() {
  startGame()
}

// 放置食物（随机位置，不在蛇身上）
function placeFood() {
  let newFood
  let attempts = 0
  do {
    newFood = {
      x: Math.floor(Math.random() * gridCount),
      y: Math.floor(Math.random() * gridCount),
    }
    attempts++
    // 防止死循环
    if (attempts > 500) break
  } while (snake.value.some(segment => segment.x === newFood.x && segment.y === newFood.y))
  food.value = newFood
}

// 游戏主循环
let gameInterval = null
let rafId = null
function gameLoop() {
  if (!gameRunning.value) return

  // 使用 pendingDirection（如果有），否则保持当前方向
  if (pendingDirection) {
    direction.value = { ...pendingDirection }
    pendingDirection = null
  }

  const head = { ...snake.value[0] }
  head.x += direction.value.x
  head.y += direction.value.y

  // 碰撞检测：撞墙
  if (head.x < 0 || head.x >= gridCount || head.y < 0 || head.y >= gridCount) {
    endGame()
    return
  }

  // 碰撞检测：撞自己
  if (snake.value.some(segment => segment.x === head.x && segment.y === head.y)) {
    endGame()
    return
  }

  // 将新头部加入蛇身
  snake.value.unshift(head)

  // 吃到食物
  if (head.x === food.value.x && head.y === food.value.y) {
    score.value += 10
    // 每吃5个食物加速一次
    if (score.value % 50 === 0 && speed.value > 80) {
      speed.value -= 15
      // 重置定时器以应用新速度
      clearInterval(gameInterval)
      gameInterval = setInterval(gameLoop, speed.value)
    }
    placeFood()
  } else {
    // 没吃到食物，移除尾部
    snake.value.pop()
  }
}

// 游戏结束
function endGame() {
  gameRunning.value = false
  gameOver.value = true
  clearInterval(gameInterval)
  // 更新最高分
  if (score.value > highScore.value) {
    highScore.value = score.value
  }
}

// 绘制游戏画面
function draw() {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')

  // 清空画布
  ctx.fillStyle = '#1a1a2e'
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)

  // 绘制网格线（淡淡的）
  ctx.strokeStyle = 'rgba(255,255,255,0.03)'
  ctx.lineWidth = 1
  for (let i = 0; i <= gridCount; i++) {
    ctx.beginPath()
    ctx.moveTo(i * gridSize, 0)
    ctx.lineTo(i * gridSize, canvasHeight)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, i * gridSize)
    ctx.lineTo(canvasWidth, i * gridSize)
    ctx.stroke()
  }

  // 绘制食物（苹果🍎效果）
  const foodX = food.value.x * gridSize
  const foodY = food.value.y * gridSize
  ctx.fillStyle = '#ff4757'
  ctx.shadowColor = '#ff4757'
  ctx.shadowBlur = 10
  ctx.beginPath()
  ctx.arc(foodX + gridSize / 2, foodY + gridSize / 2, gridSize / 2 - 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0

  // 绘制蛇身
  snake.value.forEach((segment, index) => {
    const x = segment.x * gridSize
    const y = segment.y * gridSize

    if (index === 0) {
      // 蛇头：亮绿色
      ctx.fillStyle = '#4CAF50'
      ctx.shadowColor = '#4CAF50'
      ctx.shadowBlur = 8
    } else {
      // 蛇身：渐变色，越往后越暗
      const alpha = 1 - (index / snake.value.length) * 0.5
      ctx.fillStyle = `rgba(76, 175, 80, ${alpha})`
      ctx.shadowBlur = 0
    }

    // 圆角矩形
    const radius = index === 0 ? 6 : 4
    ctx.beginPath()
    ctx.roundRect(x + 1, y + 1, gridSize - 2, gridSize - 2, radius)
    ctx.fill()
    ctx.shadowBlur = 0

    // 蛇头画眼睛
    if (index === 0) {
      ctx.fillStyle = 'white'
      const eyeSize = 3
      let eye1X, eye1Y, eye2X, eye2Y
      const cx = x + gridSize / 2
      const cy = y + gridSize / 2

      if (direction.value.y === -1) { // 向上
        eye1X = cx - 4; eye1Y = cy - 4
        eye2X = cx + 4; eye2Y = cy - 4
      } else if (direction.value.y === 1) { // 向下
        eye1X = cx - 4; eye1Y = cy + 4
        eye2X = cx + 4; eye2Y = cy + 4
      } else if (direction.value.x === -1) { // 向左
        eye1X = cx - 4; eye1Y = cy - 4
        eye2X = cx - 4; eye2Y = cy + 4
      } else { // 向右
        eye1X = cx + 4; eye1Y = cy - 4
        eye2X = cx + 4; eye2Y = cy + 4
      }

      ctx.beginPath()
      ctx.arc(eye1X, eye1Y, eyeSize, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(eye2X, eye2Y, eyeSize, 0, Math.PI * 2)
      ctx.fill()
    }
  })

  // 绘制分数
  ctx.fillStyle = 'white'
  ctx.font = 'bold 14px sans-serif'
  ctx.textAlign = 'left'
  ctx.fillText(`分数: ${score.value}`, 10, 20)
  ctx.textAlign = 'right'
  ctx.fillText(`最高: ${highScore.value}`, canvasWidth - 10, 20)

  // 游戏结束提示
  if (gameOver.value) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    ctx.fillStyle = '#ff4757'
    ctx.font = 'bold 32px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('游戏结束!', canvasWidth / 2, canvasHeight / 2 - 20)

    ctx.fillStyle = 'white'
    ctx.font = '18px sans-serif'
    ctx.fillText(`得分: ${score.value}`, canvasWidth / 2, canvasHeight / 2 + 15)

    ctx.font = '14px sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.7)'
    ctx.fillText('按 空格键 或 点击按钮 重新开始', canvasWidth / 2, canvasHeight / 2 + 45)
  }

  // 未开始时的提示
  if (!gameRunning.value && !gameOver.value && score.value === 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.4)'
    ctx.fillRect(0, 0, canvasWidth, canvasHeight)

    ctx.fillStyle = '#4CAF50'
    ctx.font = 'bold 28px sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('🐍 贪吃蛇', canvasWidth / 2, canvasHeight / 2 - 30)

    ctx.fillStyle = 'white'
    ctx.font = '16px sans-serif'
    ctx.fillText('按方向键或 WASD 开始游戏', canvasWidth / 2, canvasHeight / 2 + 5)
    ctx.font = '12px sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.fillText('每吃5个食物会加速哦！', canvasWidth / 2, canvasHeight / 2 + 30)
  }
}

// 监听游戏状态变化，触发重绘
function startDrawing() {
  // 使用 requestAnimationFrame 实现流畅绘制
  function render() {
    if (!canvasRef.value) return // 组件已卸载则停止
    draw()
    rafId = requestAnimationFrame(render)
  }
  render()
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
  nextTick(() => {
    startDrawing()
  })
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  clearInterval(gameInterval)
  if (rafId) cancelAnimationFrame(rafId)
})
</script>

<template>
  <div class="snake-game-container">
    <!-- 游戏标题 -->
    <div class="game-header">
      <h2>🐍 贪吃蛇</h2>
      <p class="subtitle">经典街机游戏</p>
    </div>

    <!-- 游戏画布 -->
    <div class="canvas-wrapper">
      <canvas
        ref="canvasRef"
        :width="canvasWidth"
        :height="canvasHeight"
      ></canvas>
    </div>

    <!-- 控制按钮 -->
    <div class="controls">
      <button @click="startGame()" class="btn btn-start" :disabled="gameRunning">
        ▶ 开始游戏
      </button>
      <button @click="restartGame()" class="btn btn-restart" :disabled="!gameOver && !gameRunning">
        ↻ 重新开始
      </button>
    </div>

    <!-- 操作说明 -->
    <div class="instructions">
      <h3>操作说明</h3>
      <div class="key-group">
        <kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd>
        <span>或</span>
        <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>
        <span>控制方向</span>
      </div>
      <div class="key-group">
        <kbd>空格</kbd>
        <span>游戏结束后重新开始</span>
      </div>
    </div>

    <!-- 分数面板 -->
    <div class="score-panel">
      <div class="score-item">
        <span class="score-label">当前分数</span>
        <span class="score-value">{{ score }}</span>
      </div>
      <div class="score-item">
        <span class="score-label">最高分数</span>
        <span class="score-value high">{{ highScore }}</span>
      </div>
      <div class="score-item">
        <span class="score-label">蛇的长度</span>
        <span class="score-value">{{ snake.length }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.snake-game-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 30px;
  max-width: 500px;
  margin: 0 auto;
}

.game-header {
  text-align: center;
  margin-bottom: 20px;
}

.game-header h2 {
  font-size: 28px;
  color: #333;
  margin: 0 0 5px 0;
}

.subtitle {
  font-size: 14px;
  color: #999;
  margin: 0;
}

.canvas-wrapper {
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.3);
  margin-bottom: 20px;
}

canvas {
  display: block;
}

.controls {
  display: flex;
  gap: 12px;
  margin-bottom: 20px;
}

.btn {
  padding: 10px 24px;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-start {
  background: #4CAF50;
  color: white;
}

.btn-start:hover:not(:disabled) {
  background: #45a049;
  transform: translateY(-1px);
}

.btn-restart {
  background: #2196F3;
  color: white;
}

.btn-restart:hover:not(:disabled) {
  background: #1976D2;
  transform: translateY(-1px);
}

.instructions {
  background: white;
  border-radius: 12px;
  padding: 16px 24px;
  width: 100%;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
  margin-bottom: 20px;
}

.instructions h3 {
  font-size: 14px;
  color: #666;
  margin: 0 0 10px 0;
  font-weight: 500;
}

.key-group {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  font-size: 14px;
  color: #555;
}

.key-group:last-child {
  margin-bottom: 0;
}

kbd {
  background: #f0f0f0;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 2px 8px;
  font-size: 12px;
  font-family: monospace;
  color: #333;
}

.score-panel {
  display: flex;
  gap: 16px;
  width: 100%;
}

.score-item {
  flex: 1;
  background: white;
  border-radius: 12px;
  padding: 16px;
  text-align: center;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
}

.score-label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 6px;
}

.score-value {
  display: block;
  font-size: 24px;
  font-weight: 700;
  color: #333;
}

.score-value.high {
  color: #4CAF50;
}
</style>
