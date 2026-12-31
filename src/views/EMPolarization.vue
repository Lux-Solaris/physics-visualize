<template>
  <div class="em-polarization">
    <header class="header">
      <div class="container">
        <router-link to="/electromagnetic-waves" class="back">← 返回电磁波</router-link>
        <h1>偏振</h1>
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
                <span class="label">偏振类型:</span>
                <span class="value">{{ polarizationTypeText }}</span>
              </div>
              <div class="info-item">
                <span class="label">偏振角 θ:</span>
                <span class="value">{{ polarizationAngle }}°</span>
              </div>
              <div class="info-item">
                <span class="label">检偏器角度 φ:</span>
                <span class="value">{{ analyzerAngle }}°</span>
              </div>
              <div class="info-item">
                <span class="label">透射强度比:</span>
                <span class="value">{{ transmissionRatio.toFixed(3) }}</span>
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
                偏振类型:
                <select v-model="polarizationType">
                  <option value="linear">线偏振</option>
                  <option value="circular">圆偏振</option>
                  <option value="elliptical">椭圆偏振</option>
                </select>
              </label>
            </div>
            <div class="control-group" v-if="polarizationType === 'linear'">
              <label>
                偏振角 θ (°): {{ polarizationAngle }}
                <input type="range" v-model.number="polarizationAngle" min="0" max="180" step="5">
              </label>
            </div>
            <div class="control-group" v-if="polarizationType === 'elliptical'">
              <label>
                椭圆率: {{ ellipticity }}
                <input type="range" v-model.number="ellipticity" min="0.1" max="1" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                检偏器角度 φ (°): {{ analyzerAngle }}
                <input type="range" v-model.number="analyzerAngle" min="0" max="180" step="5">
              </label>
            </div>
            <div class="control-group">
              <label>
                显示检偏器:
                <input type="checkbox" v-model="showAnalyzer">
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
            <p>马吕斯定律:</p>
            <p class="math">I = I₀ · cos²(θ - φ)</p>
          </div>
          <div class="formula">
            <p>线偏振光:</p>
            <p class="math">E = E₀ · cos(ωt - kx) · (cos θ · î + sin θ · ĵ)</p>
          </div>
          <div class="formula">
            <p>圆偏振光:</p>
            <p class="math">Eₓ = E₀ · cos(ωt - kx)</p>
            <p class="math">Eᵧ = E₀ · sin(ωt - kx)</p>
          </div>
          <div class="explanation">
            <h4>现象说明:</h4>
            <ul>
              <li><strong>偏振:</strong> 电磁波的电场矢量振动方向具有特定的方向性</li>
              <li><strong>线偏振:</strong> 电场矢量在一个固定平面内振动，振动方向保持不变</li>
              <li><strong>圆偏振:</strong> 电场矢量末端轨迹为圆形，分为左旋和右旋</li>
              <li><strong>椭圆偏振:</strong> 电场矢量末端轨迹为椭圆形，是更一般的情况</li>
              <li><strong>马吕斯定律:</strong> 描述偏振光通过检偏器后的强度变化规律</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'EMPolarization',
  data() {
    return {
      polarizationType: 'linear',
      polarizationAngle: 45,
      analyzerAngle: 0,
      ellipticity: 0.5,
      showAnalyzer: true,
      isPlaying: false,
      animationId: null,
      lastTime: 0,
      phase: 0,
      amplitude: 80
    }
  },
  computed: {
    polarizationTypeText() {
      const types = {
        'linear': '线偏振',
        'circular': '圆偏振',
        'elliptical': '椭圆偏振'
      }
      return types[this.polarizationType] || '线偏振'
    },
    transmissionRatio() {
      const theta = (this.polarizationAngle - this.analyzerAngle) * Math.PI / 180
      return Math.pow(Math.cos(theta), 2)
    }
  },
  mounted() {
    this.reset()
    this.draw()
  },
  beforeUnmount() {
    this.stopAnimation()
  },
  methods: {
    draw() {
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      const centerX = width / 2
      const centerY = height / 2

      ctx.clearRect(0, 0, width, height)

      // 绘制坐标轴
      ctx.strokeStyle = '#475569'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, centerY)
      ctx.lineTo(width, centerY)
      ctx.moveTo(centerX, 0)
      ctx.lineTo(centerX, height)
      ctx.stroke()

      // 绘制检偏器
      if (this.showAnalyzer) {
        this.drawAnalyzer(ctx, centerX, centerY, this.analyzerAngle)
      }

      // 绘制偏振光
      const angleRad = this.polarizationAngle * Math.PI / 180

      if (this.polarizationType === 'linear') {
        this.drawLinearPolarization(ctx, centerX, centerY, angleRad)
      } else if (this.polarizationType === 'circular') {
        this.drawCircularPolarization(ctx, centerX, centerY)
      } else if (this.polarizationType === 'elliptical') {
        this.drawEllipticalPolarization(ctx, centerX, centerY, angleRad)
      }

      // 绘制图例
      this.drawLegend(ctx)
    },
    drawAnalyzer(ctx, cx, cy, angle) {
      const size = 120
      const rad = angle * Math.PI / 180

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(rad)

      // 绘制检偏器框架
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 3
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.rect(-size/2, -size/2, size, size)
      ctx.stroke()
      ctx.setLineDash([])

      // 绘制偏振方向指示
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(-size/2 + 10, 0)
      ctx.lineTo(size/2 - 10, 0)
      ctx.stroke()

      // 绘制箭头
      this.drawArrow(ctx, -size/2 + 10, 0, size/2 - 10, 0, '#f59e0b')

      ctx.restore()

      // 标注角度
      ctx.fillStyle = '#f59e0b'
      ctx.font = '12px sans-serif'
      ctx.fillText(`检偏器: ${angle}°`, cx + size/2 + 10, cy - size/2 + 20)
    },
    drawLinearPolarization(ctx, cx, cy, angle) {
      const cosA = Math.cos(angle)
      const sinA = Math.sin(angle)

      // 绘制偏振方向线
      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 2
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(cx - this.amplitude * cosA, cy - this.amplitude * sinA)
      ctx.lineTo(cx + this.amplitude * cosA, cy + this.amplitude * sinA)
      ctx.stroke()
      ctx.setLineDash([])

      // 绘制振动矢量
      const vibration = this.amplitude * Math.cos(this.phase)
      const vx = vibration * cosA
      const vy = vibration * sinA

      this.drawArrow(ctx, cx, cy, cx + vx, cy + vy, '#ef4444')

      // 绘制波源点
      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.arc(cx, cy, 5, 0, Math.PI * 2)
      ctx.fill()

      // 标注
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '12px sans-serif'
      ctx.fillText(`偏振方向: ${this.polarizationAngle}°`, 20, ctx.canvas.height - 40)
    },
    drawCircularPolarization(ctx, cx, cy) {
      // 绘制圆轨迹
      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 2
      ctx.setLineDash([3, 3])
      ctx.beginPath()
      ctx.arc(cx, cy, this.amplitude, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])

      // 计算当前位置
      const x = this.amplitude * Math.cos(this.phase)
      const y = this.amplitude * Math.sin(this.phase)

      // 绘制电场矢量
      this.drawArrow(ctx, cx, cy, cx + x, cy + y, '#3b82f6')

      // 绘制旋转方向指示
      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(cx, cy, this.amplitude + 15, this.phase, this.phase + Math.PI / 3)
      ctx.stroke()

      // 箭头指示旋转方向
      const arrowAngle = this.phase + Math.PI / 6
      const ax = cx + (this.amplitude + 15) * Math.cos(arrowAngle)
      const ay = cy + (this.amplitude + 15) * Math.sin(arrowAngle)
      ctx.fillStyle = '#3b82f6'
      ctx.beginPath()
      ctx.arc(ax, ay, 3, 0, Math.PI * 2)
      ctx.fill()
    },
    drawEllipticalPolarization(ctx, cx, cy, angle) {
      const a = this.amplitude
      const b = this.amplitude * this.ellipticity

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(angle)

      // 绘制椭圆轨迹
      ctx.strokeStyle = '#8b5cf6'
      ctx.lineWidth = 2
      ctx.setLineDash([3, 3])
      ctx.beginPath()
      for (let t = 0; t <= Math.PI * 2; t += 0.1) {
        const x = a * Math.cos(t)
        const y = b * Math.sin(t)
        if (t === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
      ctx.closePath()
      ctx.stroke()
      ctx.setLineDash([])

      // 计算当前位置
      const x = a * Math.cos(this.phase)
      const y = b * Math.sin(this.phase)

      // 绘制电场矢量
      ctx.strokeStyle = '#8b5cf6'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(x, y)
      ctx.stroke()

      // 箭头
      const arrowAngle = Math.atan2(y, x)
      const headLength = 10
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x - headLength * Math.cos(arrowAngle - Math.PI / 6), y - headLength * Math.sin(arrowAngle - Math.PI / 6))
      ctx.lineTo(x - headLength * Math.cos(arrowAngle + Math.PI / 6), y - headLength * Math.sin(arrowAngle + Math.PI / 6))
      ctx.closePath()
      ctx.fillStyle = '#8b5cf6'
      ctx.fill()

      ctx.restore()
    },
    drawArrow(ctx, fromX, fromY, toX, toY, color) {
      const headLength = 10
      const angle = Math.atan2(toY - fromY, toX - fromX)

      ctx.strokeStyle = color
      ctx.fillStyle = color
      ctx.lineWidth = 3

      ctx.beginPath()
      ctx.moveTo(fromX, fromY)
      ctx.lineTo(toX, toY)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(toX, toY)
      ctx.lineTo(toX - headLength * Math.cos(angle - Math.PI / 6), toY - headLength * Math.sin(angle - Math.PI / 6))
      ctx.lineTo(toX - headLength * Math.cos(angle + Math.PI / 6), toY - headLength * Math.sin(angle + Math.PI / 6))
      ctx.closePath()
      ctx.fill()
    },
    drawLegend(ctx) {
      const width = ctx.canvas.width

      ctx.fillStyle = '#ef4444'
      ctx.fillRect(width - 150, 20, 15, 3)
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '12px sans-serif'
      ctx.fillText('电场矢量', width - 130, 25)

      if (this.showAnalyzer) {
        ctx.strokeStyle = '#f59e0b'
        ctx.lineWidth = 2
        ctx.setLineDash([3, 3])
        ctx.beginPath()
        ctx.moveTo(width - 150, 40)
        ctx.lineTo(width - 135, 40)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.fillStyle = '#e2e8f0'
        ctx.fillText('检偏器', width - 130, 45)
      }
    },
    animate(currentTime) {
      if (!this.lastTime) this.lastTime = currentTime
      const deltaTime = (currentTime - this.lastTime) / 1000
      this.lastTime = currentTime

      // 更新相位
      this.phase += deltaTime * 3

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
      this.draw()
    }
  }
}
</script>

<style scoped>
.em-polarization {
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

.control-group select {
  width: 100%;
  padding: 0.5rem;
  border-radius: 0.375rem;
  border: 1px solid #d1d5db;
  background: white;
  color: #1f2937;
  font-size: 0.875rem;
  margin-top: 0.5rem;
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
