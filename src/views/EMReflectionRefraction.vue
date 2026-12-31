<template>
  <div class="em-reflection-refraction">
    <header class="header">
      <div class="container">
        <router-link to="/electromagnetic-waves" class="back">← 返回电磁波</router-link>
        <h1>反射与折射</h1>
        <span class="badge completed">已完成</span>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="content">
          <div class="simulation">
            <canvas ref="canvas" width="800" height="400"></canvas>
            <div class="info">
              <div class="info-item">
                <span class="label">入射角 θᵢ:</span>
                <span class="value">{{ incidentAngle }}°</span>
              </div>
              <div class="info-item">
                <span class="label">反射角 θᵣ:</span>
                <span class="value">{{ incidentAngle }}°</span>
              </div>
              <div class="info-item">
                <span class="label">折射角 θₜ:</span>
                <span class="value">{{ refractedAngle === -1 ? '全反射' : refractedAngle.toFixed(1) + '°' }}</span>
              </div>
              <div class="info-item">
                <span class="label">临界角:</span>
                <span class="value">{{ criticalAngle.toFixed(1) }}°</span>
              </div>
            </div>
          </div>

          <div class="controls">
            <h3>参数控制</h3>
            <div class="buttons main-buttons">
              <button @click="togglePlay" :class="{ playing: isPlaying }">
                {{ isPlaying ? '暂停' : '开始' }}
              </button>
            </div>
            <div class="control-group">
              <label>
                入射角 θᵢ (°): {{ incidentAngle }}
                <input type="range" v-model.number="incidentAngle" min="0" max="89" step="1">
              </label>
            </div>
            <div class="control-group">
              <label>
                入射介质折射率 n₁: {{ n1 }}
                <input type="range" v-model.number="n1" min="1" max="3" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                折射介质折射率 n₂: {{ n2 }}
                <input type="range" v-model.number="n2" min="1" max="3" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                显示反射波:
                <input type="checkbox" v-model="showReflection">
              </label>
            </div>
            <div class="control-group">
              <label>
                显示折射波:
                <input type="checkbox" v-model="showRefraction">
              </label>
            </div>

            <div class="buttons">
              <button @click="reset">重置</button>
            </div>
          </div>
        </div>

        <div class="theory">
          <h3>理论说明</h3>
          <div class="formula">
            <p>斯涅尔定律:</p>
            <p class="math">n₁ · sin(θᵢ) = n₂ · sin(θₜ)</p>
          </div>
          <div class="formula">
            <p>反射定律:</p>
            <p class="math">θᵢ = θᵣ</p>
          </div>
          <div class="formula">
            <p>临界角 (全反射):</p>
            <p class="math">θc = arcsin(n₂/n₁)  (当 n₁ > n₂)</p>
          </div>
          <div class="explanation">
            <h4>现象说明:</h4>
            <ul>
              <li><strong>反射:</strong> 电磁波在界面处部分反射，反射角等于入射角</li>
              <li><strong>折射:</strong> 电磁波进入不同介质时传播方向改变，遵循斯涅尔定律</li>
              <li><strong>全反射:</strong> 当光从光密介质射向光疏介质且入射角大于临界角时发生</li>
              <li><strong>菲涅尔公式:</strong> 描述反射和透射波的振幅与相位关系</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
// 默认值常量
const DEFAULT_VALUES = {
  incidentAngle: 45,
  n1: 1.0,
  n2: 1.5,
  showReflection: true,
  showRefraction: true,
  wavelength: 80
}

export default {
  name: 'EMReflectionRefraction',
  data() {
    return {
      incidentAngle: DEFAULT_VALUES.incidentAngle,
      n1: DEFAULT_VALUES.n1,
      n2: DEFAULT_VALUES.n2,
      showReflection: DEFAULT_VALUES.showReflection,
      showRefraction: DEFAULT_VALUES.showRefraction,
      isPlaying: false,
      animationId: null,
      lastTime: 0,
      phase: 0,
      wavelength: DEFAULT_VALUES.wavelength
    }
  },
  computed: {
    refractedAngle() {
      const sinThetaT = (this.n1 / this.n2) * Math.sin(this.incidentAngle * Math.PI / 180)
      if (Math.abs(sinThetaT) > 1) {
        return -1 // 全反射
      }
      return Math.asin(sinThetaT) * 180 / Math.PI
    },
    criticalAngle() {
      if (this.n1 <= this.n2) {
        return 90
      }
      return Math.asin(this.n2 / this.n1) * 180 / Math.PI
    },
    isTotalReflection() {
      return this.refractedAngle === -1 && this.n1 > this.n2
    }
  },
  watch: {
    // 确保入射角在有效范围内
    incidentAngle(newValue) {
      if (newValue < 0) {
        this.incidentAngle = 0
      } else if (newValue > 89) {
        this.incidentAngle = 89
      }
    },
    // 确保折射率为正数
    n1(newValue) {
      if (newValue <= 0) {
        this.n1 = 0.1
      }
    },
    n2(newValue) {
      if (newValue <= 0) {
        this.n2 = 0.1
      }
    }
  },
  mounted() {
    this.reset()
    this.draw()
    this.resizeCanvas()
    window.addEventListener('resize', this.resizeCanvas)
  },
  beforeUnmount() {
    this.stopAnimation()
    window.removeEventListener('resize', this.resizeCanvas)
  },
  methods: {
    drawStaticElements(ctx, width, height, centerX, centerY) {
      // 绘制两种介质
      // 介质1 (上方)
      ctx.fillStyle = 'rgba(59, 130, 246, 0.1)'
      ctx.fillRect(0, 0, width, centerY)
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '14px sans-serif'
      ctx.fillText(`介质 1 (n₁ = ${this.n1})`, 20, 30)

      // 介质2 (下方)
      ctx.fillStyle = 'rgba(139, 92, 246, 0.1)'
      ctx.fillRect(0, centerY, width, height - centerY)
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '14px sans-serif'
      ctx.fillText(`介质 2 (n₂ = ${this.n2})`, 20, height - 20)

      // 绘制界面线
      ctx.strokeStyle = '#94a3b8'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, centerY)
      ctx.lineTo(width, centerY)
      ctx.stroke()

      // 绘制法线
      ctx.strokeStyle = '#64748b'
      ctx.lineWidth = 1
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(centerX, 20)
      ctx.lineTo(centerX, height - 20)
      ctx.stroke()
      ctx.setLineDash([])

      // 绘制角度标注
      this.drawAngleLabels(ctx, centerX, centerY)

      // 全反射提示
      if (this.isTotalReflection) {
        ctx.fillStyle = '#ef4444'
        ctx.font = 'bold 16px sans-serif'
        ctx.fillText('全反射!', width - 120, centerY - 20)
      }
    },
    draw() {
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      const centerX = width / 2
      const centerY = height / 2

      ctx.clearRect(0, 0, width, height)

      // 绘制静态元素
      this.drawStaticElements(ctx, width, height, centerX, centerY)

      // 绘制反射波 (先绘制，因为反射发生在界面处)
      if (this.showReflection) {
        this.drawReflectedWave(ctx, centerX, centerY)
      }

      // 绘制折射波 (如果不是全反射)
      if (this.showRefraction && !this.isTotalReflection) {
        this.drawRefractedWave(ctx, centerX, centerY)
      }

      // 绘制入射波 (最后绘制，使其看起来像是到达界面)
      this.drawIncidentWave(ctx, centerX, centerY)
    },
    drawIncidentWave(ctx, cx, cy) {
      // 修正入射角度计算：从法线（垂直向下）开始计算入射角
      const angle = (270 - this.incidentAngle) * Math.PI / 180
      const waveLength = this.wavelength
      const numWaves = 4

      ctx.strokeStyle = '#3b82f6'
      ctx.fillStyle = '#3b82f6'
      ctx.lineWidth = 2

      for (let i = 0; i < numWaves; i++) {
        const offset = i * waveLength * 0.5 - this.phase
        const startX = cx + offset * Math.cos(angle)
        const startY = cy + offset * Math.sin(angle)

        if (startY < 20 || startY > cy - 10) continue

        // 绘制波纹线
        this.drawWaveLine(ctx, startX, startY, angle + Math.PI, waveLength * 0.4)

        // 在波纹线之间添加圆点，使波前更密集
        const dotOffset = waveLength * 0.25
        const dotX = cx + (offset + dotOffset) * Math.cos(angle)
        const dotY = cy + (offset + dotOffset) * Math.sin(angle)
        
        if (dotY >= 20 && dotY <= cy - 10) {
          ctx.beginPath()
          ctx.arc(dotX, dotY, 4, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // 绘制入射光线
      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 3
      ctx.beginPath()
      const rayLength = 150
      ctx.moveTo(cx + 5 * Math.cos(angle), cy + 5 * Math.sin(angle))
      ctx.lineTo(cx + rayLength * Math.cos(angle), cy + rayLength * Math.sin(angle))
      ctx.stroke()

      // 箭头
      this.drawArrow(ctx, cx + rayLength * Math.cos(angle), cy + rayLength * Math.sin(angle), cx, cy, '#3b82f6')
    },
    drawReflectedWave(ctx, cx, cy) {
      const angle = (90 - this.incidentAngle) * Math.PI / 180
      const waveLength = this.wavelength
      const numWaves = 4

      ctx.fillStyle = '#06b6d4'

      for (let i = 0; i < numWaves; i++) {
        const offset = i * waveLength * 0.5 - this.phase
        const startX = cx - offset * Math.cos(angle)
        const startY = cy + offset * Math.sin(angle)

        if (startY < 20 || startY > cy - 10) continue

        // 用粗点（圆弧段）表示波前
        ctx.beginPath()
        ctx.arc(startX, startY, 4, 0, Math.PI * 2)
        ctx.fill()
      }

      // 绘制反射光线
      ctx.strokeStyle = '#06b6d4'
      ctx.lineWidth = 3
      ctx.beginPath()
      const rayLength = 120
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + (rayLength - 5) * Math.cos(angle), cy - (rayLength - 5) * Math.sin(angle))
      ctx.stroke()

      // 箭头
      this.drawArrow(ctx, cx, cy, cx + rayLength * Math.cos(angle), cy - rayLength * Math.sin(angle), '#06b6d4')
    },
    drawRefractedWave(ctx, cx, cy) {
      const refractedRad = this.refractedAngle * Math.PI / 180
      const angle = (90 - this.refractedAngle) * Math.PI / 180
      const waveLength = this.wavelength * (this.n1 / this.n2)
      const numWaves = 4

      ctx.strokeStyle = '#8b5cf6'
      ctx.lineWidth = 2

      for (let i = 0; i < numWaves; i++) {
        const offset = i * waveLength * 0.5 - this.phase
        const startX = cx - offset * Math.cos(angle)
        const startY = cy - offset * Math.sin(angle)

        if (startY < cy + 10 || startY > ctx.canvas.height - 20) continue

        this.drawWaveLine(ctx, startX, startY, angle + Math.PI, waveLength * 0.4)
      }

      // 绘制折射光线
      ctx.strokeStyle = '#8b5cf6'
      ctx.lineWidth = 3
      ctx.beginPath()
      const rayLength = 150
      ctx.moveTo(cx, cy)
      ctx.lineTo(cx + (rayLength - 5) * Math.cos(angle), cy + (rayLength - 5) * Math.sin(angle))
      ctx.stroke()

      // 箭头
      this.drawArrow(ctx, cx, cy, cx + rayLength * Math.cos(angle), cy + rayLength * Math.sin(angle), '#8b5cf6')
    },
    drawWaveLine(ctx, x, y, angle, length) {
      ctx.beginPath()
      ctx.moveTo(x - length * Math.cos(angle + Math.PI / 2), y - length * Math.sin(angle + Math.PI / 2))
      ctx.lineTo(x + length * Math.cos(angle + Math.PI / 2), y + length * Math.sin(angle + Math.PI / 2))
      ctx.stroke()
    },
    drawArrow(ctx, fromX, fromY, toX, toY, color) {
      const headLength = 10
      const angle = Math.atan2(toY - fromY, toX - fromX)

      ctx.fillStyle = color

      ctx.beginPath()
      ctx.moveTo(toX, toY)
      ctx.lineTo(toX - headLength * Math.cos(angle - Math.PI / 6), toY - headLength * Math.sin(angle - Math.PI / 6))
      ctx.lineTo(toX - headLength * Math.cos(angle + Math.PI / 6), toY - headLength * Math.sin(angle + Math.PI / 6))
      ctx.closePath()
      ctx.fill()
    },
    drawAngleLabels(ctx, cx, cy) {
      const radius = 50

      // 入射角标注
      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cy, radius, -Math.PI / 2, (270 - this.incidentAngle) * Math.PI / 180, true)
      ctx.stroke()

      ctx.fillStyle = '#3b82f6'
      ctx.font = '12px sans-serif'
      ctx.fillText(`θᵢ = ${this.incidentAngle}°`, cx - 60, cy - radius - 10)

      // 反射角标注（仅当显示反射波时）
      if (this.showReflection) {
        ctx.strokeStyle = '#06b6d4'
        ctx.beginPath()
        ctx.arc(cx, cy, radius - 10, -Math.PI / 2, (-90 + this.incidentAngle) * Math.PI / 180)
        ctx.stroke()

        ctx.fillStyle = '#06b6d4'
        ctx.fillText(`θᵣ = ${this.incidentAngle}°`, cx + 15, cy - radius - 10)
      }

      // 折射角标注（仅当显示折射波且不是全反射时）
      if (this.showRefraction && !this.isTotalReflection && this.refractedAngle !== -1) {
        ctx.strokeStyle = '#8b5cf6'
        ctx.beginPath()
        ctx.arc(cx, cy, radius, Math.PI / 2, (90 - this.refractedAngle) * Math.PI / 180, true)
        ctx.stroke()

        ctx.fillStyle = '#8b5cf6'
        ctx.fillText(`θₜ = ${this.refractedAngle.toFixed(1)}°`, cx + 15, cy + radius + 20)
      }
    },
    animate(currentTime) {
      if (!this.lastTime) this.lastTime = currentTime
      const deltaTime = (currentTime - this.lastTime) / 1000
      this.lastTime = currentTime

      // 更新相位
      this.phase += deltaTime * 100

      this.draw()

      if (this.isPlaying) {
        this.animationId = requestAnimationFrame(this.animate)
      }
    },
    togglePlay() {
      this.isPlaying = !this.isPlaying
      if (this.isPlaying) {
        this.lastTime = 0
        this.animationId = requestAnimationFrame(this.animate)
      } else {
        this.stopAnimation()
      }
    },
    stopAnimation() {
      if (this.animationId) {
        cancelAnimationFrame(this.animationId)
        this.animationId = null
      }
    },
    reset() {
      this.phase = 0
      this.lastTime = 0
      this.stopAnimation()
      this.isPlaying = false
      this.incidentAngle = DEFAULT_VALUES.incidentAngle
      this.n1 = DEFAULT_VALUES.n1
      this.n2 = DEFAULT_VALUES.n2
      this.showReflection = DEFAULT_VALUES.showReflection
      this.showRefraction = DEFAULT_VALUES.showRefraction
      this.wavelength = DEFAULT_VALUES.wavelength
      this.draw()
    },
    resizeCanvas() {
      const canvas = this.$refs.canvas
      if (!canvas) return
      
      const container = canvas.parentElement
      if (!container) return
      
      // 设置Canvas宽度为容器宽度
      canvas.width = container.clientWidth
      // 保持高度比例
      canvas.height = canvas.width / 2
      
      // 重新绘制
      this.draw()
    }
  }
}
</script>

<style scoped>
.em-reflection-refraction {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f3f4f6;
}

.header {
  background: white;
  padding: 1rem 0;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.back {
  color: #6b7280;
  font-size: 0.875rem;
  display: inline-block;
}

.back:hover {
  color: #3b82f6;
}

.header h1 {
  font-size: 1.5rem;
  color: #1f2937;
  flex: 1;
}

.badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
}

.badge.completed {
  background: #d1fae5;
  color: #065f46;
}

.main {
  flex: 1;
  padding: 2rem 1rem;
}

.main > .container {
  display: block;
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 1rem;
}

.content {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
}

.simulation {
  background: white;
  padding: 1.5rem;
  border-radius: 0.75rem;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

canvas {
  width: 100%;
  height: auto;
  background: #1e293b;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
}

.info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.info-item {
  text-align: center;
  background: #f8fafc;
  padding: 0.75rem;
  border-radius: 0.5rem;
}

.label {
  display: block;
  color: #64748b;
  font-size: 0.75rem;
  margin-bottom: 0.25rem;
}

.value {
  display: block;
  color: #0f172a;
  font-size: 1rem;
  font-weight: 600;
}

.controls {
  background: white;
  padding: 1.5rem;
  border-radius: 0.75rem;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

.controls h3 {
  font-size: 1.25rem;
  color: #1f2937;
  margin-bottom: 1.5rem;
}

.control-group {
  margin-bottom: 1.5rem;
}

.control-group label {
  display: block;
  color: #374151;
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
}

.control-group input[type="range"] {
  width: 100%;
  height: 8px;
  border-radius: 4px;
  background: #e5e7eb;
  outline: none;
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
}

.control-group input[type="range"]::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #3b82f6;
  cursor: pointer;
}

.control-group input[type="range"]::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #3b82f6;
  cursor: pointer;
}

.control-group input[type="checkbox"] {
  width: auto;
  margin-left: 0.5rem;
}

.buttons.main-buttons {
  margin-bottom: 1.5rem;
}

.buttons {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
}

button {
  flex: 1;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.2s;
  border: none;
  cursor: pointer;
}

button:first-child {
  background: #3b82f6;
  color: white;
}

button:first-child:hover {
  background: #2563eb;
}

button:first-child.playing {
  background: #ef4444;
}

button:first-child.playing:hover {
  background: #dc2626;
}

button:last-child {
  background: #e5e7eb;
  color: #374151;
}

button:last-child:hover {
  background: #d1d5db;
}

.theory {
  background: white;
  padding: 2rem;
  border-radius: 0.75rem;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
}

.theory h3 {
  font-size: 1.25rem;
  color: #1f2937;
  margin-bottom: 1.5rem;
}

.formula {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 0.5rem;
}

.formula p {
  color: #6b7280;
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
}

.math {
  color: #1f2937;
  font-size: 1.125rem;
  font-weight: 500;
  font-family: 'Courier New', monospace;
}

.explanation {
  margin-top: 1.5rem;
}

.explanation h4 {
  font-size: 1rem;
  color: #1f2937;
  margin-bottom: 0.75rem;
}

.explanation ul {
  list-style: none;
  padding: 0;
}

.explanation li {
  color: #4b5563;
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
  padding-left: 1rem;
  position: relative;
}

.explanation li::before {
  content: '•';
  color: #3b82f6;
  position: absolute;
  left: 0;
}

.explanation li strong {
  color: #1f2937;
}

@media (max-width: 1024px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
