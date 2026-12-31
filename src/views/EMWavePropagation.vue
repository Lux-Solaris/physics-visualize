<template>
  <div class="em-wave-propagation">
    <header class="header">
      <div class="container">
        <router-link to="/electromagnetic-waves" class="back">← 返回电磁波</router-link>
        <h1>电磁波传播</h1>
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
                <span class="label">电场振幅 E₀:</span>
                <span class="value">{{ amplitude }} V/m</span>
              </div>
              <div class="info-item">
                <span class="label">波长 λ:</span>
                <span class="value">{{ wavelength.toFixed(2) }} m</span>
              </div>
              <div class="info-item">
                <span class="label">频率 f:</span>
                <span class="value">{{ frequency.toFixed(1) }} Hz</span>
              </div>
              <div class="info-item">
                <span class="label">波速 c:</span>
                <span class="value">3.00 × 10⁸ m/s</span>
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
                频率 f (Hz): {{ frequency }}
                <input type="range" v-model.number="frequency" min="0.5" max="5" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                波长 λ (m): {{ wavelength }}
                <input type="range" v-model.number="wavelength" min="50" max="200" step="5">
              </label>
            </div>
            <div class="control-group">
              <label>
                振幅 E₀ (V/m): {{ amplitude }}
                <input type="range" v-model.number="amplitude" min="30" max="100" step="5">
              </label>
            </div>
            <div class="control-group">
              <label>
                传播速度: {{ speed }}
                <input type="range" v-model.number="speed" min="1" max="5" step="0.5">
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
            <p>电磁波方程:</p>
            <p class="math">E = E₀ · cos(kx - ωt)</p>
            <p class="math">B = B₀ · cos(kx - ωt)</p>
          </div>
          <div class="formula">
            <p>波数与角频率:</p>
            <p class="math">k = 2π/λ,  ω = 2πf</p>
          </div>
          <div class="formula">
            <p>波速关系:</p>
            <p class="math">c = λf = 1/√(μ₀ε₀) ≈ 3×10⁸ m/s</p>
          </div>
          <div class="explanation">
            <h4>现象说明:</h4>
            <ul>
              <li><strong>电场与磁场:</strong> 电磁波由相互垂直的电场(红色)和磁场(蓝色)组成</li>
              <li><strong>传播方向:</strong> 电场、磁场与传播方向三者相互垂直</li>
              <li><strong>横波特性:</strong> 电磁波是横波，振动方向垂直于传播方向</li>
              <li><strong>能量传播:</strong> 电磁波携带能量，能流密度由坡印廷矢量 S = E × B/μ₀ 描述</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'EMWavePropagation',
  data() {
    return {
      frequency: 1.5,
      wavelength: 120,
      amplitude: 60,
      speed: 2,
      time: 0,
      isPlaying: false,
      animationId: null,
      lastTime: 0,
      phase: 0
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
      const centerY = height / 2

      ctx.clearRect(0, 0, width, height)

      // 绘制坐标轴
      ctx.strokeStyle = '#475569'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, centerY)
      ctx.lineTo(width, centerY)
      ctx.stroke()

      // 绘制传播方向箭头
      ctx.fillStyle = '#94a3b8'
      ctx.font = '14px sans-serif'
      ctx.fillText('传播方向 →', width - 100, centerY + 25)

      // 绘制电场 (红色，垂直方向)
      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 3
      ctx.beginPath()
      for (let x = 0; x < width; x += 2) {
        const k = (2 * Math.PI) / this.wavelength
        const eField = this.amplitude * Math.sin(k * x - this.phase)
        const y = centerY - eField
        if (x === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
      ctx.stroke()

      // 绘制电场矢量箭头
      ctx.fillStyle = '#ef4444'
      for (let x = 20; x < width; x += 60) {
        const k = (2 * Math.PI) / this.wavelength
        const eField = this.amplitude * Math.sin(k * x - this.phase)
        if (Math.abs(eField) > 5) {
          this.drawArrow(ctx, x, centerY, x, centerY - eField, '#ef4444')
        }
      }

      // 绘制磁场 (蓝色，垂直于屏幕方向，用圆点大小表示)
      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 3
      ctx.beginPath()
      for (let x = 0; x < width; x += 2) {
        const k = (2 * Math.PI) / this.wavelength
        const bField = (this.amplitude * 0.8) * Math.sin(k * x - this.phase)
        const y = centerY + bField * 0.6
        if (x === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
      ctx.stroke()

      // 绘制磁场矢量箭头
      ctx.fillStyle = '#3b82f6'
      for (let x = 50; x < width; x += 60) {
        const k = (2 * Math.PI) / this.wavelength
        const bField = (this.amplitude * 0.8) * Math.sin(k * x - this.phase)
        if (Math.abs(bField) > 5) {
          this.drawArrow(ctx, x, centerY, x, centerY + bField * 0.6, '#3b82f6')
        }
      }

      // 绘制图例
      ctx.fillStyle = '#ef4444'
      ctx.fillRect(20, 20, 20, 3)
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '12px sans-serif'
      ctx.fillText('电场 E (垂直)', 45, 25)

      ctx.fillStyle = '#3b82f6'
      ctx.fillRect(20, 40, 20, 3)
      ctx.fillStyle = '#e2e8f0'
      ctx.fillText('磁场 B (水平)', 45, 45)
    },
    drawArrow(ctx, fromX, fromY, toX, toY, color) {
      const headLength = 8
      const angle = Math.atan2(toY - fromY, toX - fromX)

      ctx.strokeStyle = color
      ctx.fillStyle = color
      ctx.lineWidth = 2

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
    animate(currentTime) {
      if (!this.lastTime) this.lastTime = currentTime
      const deltaTime = (currentTime - this.lastTime) / 1000
      this.lastTime = currentTime

      // 更新相位
      this.phase += this.speed * deltaTime * this.frequency * 2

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
.em-wave-propagation {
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
