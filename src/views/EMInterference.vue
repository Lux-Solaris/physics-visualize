<template>
  <div class="em-interference">
    <header class="header">
      <div class="container">
        <router-link to="/electromagnetic-waves" class="back">← 返回电磁波</router-link>
        <h1>电磁波干涉</h1>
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
                <span class="label">波源间距 d:</span>
                <span class="value">{{ sourceDistance }} m</span>
              </div>
              <div class="info-item">
                <span class="label">波长 λ:</span>
                <span class="value">{{ wavelength }} m</span>
              </div>
              <div class="info-item">
                <span class="label">相位差:</span>
                <span class="value">{{ phaseDifference }}°</span>
              </div>
              <div class="info-item">
                <span class="label">干涉类型:</span>
                <span class="value">{{ interferenceType }}</span>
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
                波源间距 d (m): {{ sourceDistance }}
                <input type="range" v-model.number="sourceDistance" min="1" max="8" step="0.5">
              </label>
            </div>
            <div class="control-group">
              <label>
                波长 λ (m): {{ wavelength }}
                <input type="range" v-model.number="wavelength" min="0.5" max="3" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                相位差 (°): {{ phaseDifference }}
                <input type="range" v-model.number="phaseDifference" min="0" max="360" step="15">
              </label>
            </div>
            <div class="control-group">
              <label>
                显示波前:
                <input type="checkbox" v-model="showWavefronts">
              </label>
            </div>
            <div class="control-group">
              <label>
                显示强度分布:
                <input type="checkbox" v-model="showIntensity">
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
            <p>波的叠加原理:</p>
            <p class="math">E = E₁ + E₂</p>
          </div>
          <div class="formula">
            <p>光程差:</p>
            <p class="math">Δ = d · sin θ</p>
          </div>
          <div class="formula">
            <p>干涉条件:</p>
            <p class="math">相长干涉: Δ = mλ (m = 0, ±1, ±2, ...)</p>
            <p class="math">相消干涉: Δ = (m + 1/2)λ</p>
          </div>
          <div class="explanation">
            <h4>现象说明:</h4>
            <ul>
              <li><strong>波的叠加:</strong> 两列或多列波相遇时，各点的振动是各列波在该点引起振动的矢量和</li>
              <li><strong>相长干涉:</strong> 相位差为2π的整数倍时，振幅最大，形成亮纹</li>
              <li><strong>相消干涉:</strong> 相位差为π的奇数倍时，振幅最小，形成暗纹</li>
              <li><strong>干涉条纹:</strong> 在观察屏上呈现明暗相间的稳定条纹</li>
              <li><strong>双缝干涉:</strong> 经典的杨氏双缝实验展示了光的波动性</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'EMInterference',
  data() {
    return {
      sourceDistance: 4,
      wavelength: 1.5,
      phaseDifference: 0,
      showWavefronts: true,
      showIntensity: true,
      isPlaying: false,
      animationId: null,
      lastTime: 0,
      time: 0,
      source1X: 150,
      sourceY: 200,
      screenX: 650
    }
  },
  computed: {
    source2X() {
      return this.source1X + this.sourceDistance * 30
    },
    interferenceType() {
      if (this.phaseDifference === 0) return '相长干涉'
      if (this.phaseDifference === 180) return '相消干涉'
      return '部分干涉'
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

      ctx.clearRect(0, 0, width, height)

      // 绘制背景
      ctx.fillStyle = '#0f172a'
      ctx.fillRect(0, 0, width, height)

      // 绘制干涉图样（先绘制，作为底层）
      this.drawInterferencePattern(ctx)

      // 绘制波源
      this.drawSources(ctx)

      // 绘制波前（在干涉图样之上绘制）
      if (this.showWavefronts) {
        this.drawWavefronts(ctx)
      }

      // 绘制屏幕
      this.drawScreen(ctx)

      // 绘制强度分布
      if (this.showIntensity) {
        this.drawIntensity(ctx)
      }

      // 绘制图例
      this.drawLegend(ctx)
    },
    drawSources(ctx) {
      // 波源1
      ctx.fillStyle = '#3b82f6'
      ctx.beginPath()
      ctx.arc(this.source1X, this.sourceY, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '12px sans-serif'
      ctx.fillText('S₁', this.source1X - 5, this.sourceY - 15)

      // 波源2
      ctx.fillStyle = '#3b82f6'
      ctx.beginPath()
      ctx.arc(this.source2X, this.sourceY, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#e2e8f0'
      ctx.fillText('S₂', this.source2X - 5, this.sourceY - 15)
    },
    drawWavefronts(ctx) {
      const maxRadius = Math.max(this.screenX - this.source1X, this.screenX - this.source2X) + 50
      const numRings = Math.floor(maxRadius / (this.wavelength * 20))

      // 波源1的波前
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)'
      ctx.lineWidth = 2
      for (let i = 0; i < numRings; i++) {
        const radius = (i * this.wavelength * 20 + this.time * 30) % maxRadius
        if (radius > 10) {
          ctx.beginPath()
          ctx.arc(this.source1X, this.sourceY, radius, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      // 波源2的波前
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.3)'
      for (let i = 0; i < numRings; i++) {
        const phaseOffset = (this.phaseDifference * Math.PI / 180) * (this.wavelength * 20) / (2 * Math.PI)
        const radius = (i * this.wavelength * 20 + this.time * 30 + phaseOffset) % maxRadius
        if (radius > 10) {
          ctx.beginPath()
          ctx.arc(this.source2X, this.sourceY, radius, 0, Math.PI * 2)
          ctx.stroke()
        }
      }
    },
    drawInterferencePattern(ctx) {
      const imageData = ctx.createImageData(ctx.canvas.width, ctx.canvas.height)
      const data = imageData.data

      for (let y = 0; y < ctx.canvas.height; y++) {
        for (let x = 0; x < ctx.canvas.width; x++) {
          // 计算到两个波源的距离
          const d1 = Math.sqrt(Math.pow(x - this.source1X, 2) + Math.pow(y - this.sourceY, 2))
          const d2 = Math.sqrt(Math.pow(x - this.source2X, 2) + Math.pow(y - this.sourceY, 2))

          // 计算相位
          const k = (2 * Math.PI) / (this.wavelength * 20)
          const phi1 = k * d1 - this.time * 3
          const phi2 = k * d2 - this.time * 3 + (this.phaseDifference * Math.PI / 180)

          // 叠加振幅
          const amplitude = Math.cos(phi1) + Math.cos(phi2)
          const intensity = Math.pow(amplitude / 2, 2)

          // 只绘制在波源和屏幕之间的区域
          if (x > this.source1X - 20 && x < this.screenX && y > 20 && y < ctx.canvas.height - 20) {
            const index = (y * ctx.canvas.width + x) * 4
            const brightness = Math.floor(intensity * 100)
            data[index] = brightness + 20     // R
            data[index + 1] = brightness + 40 // G
            data[index + 2] = brightness + 80 // B
            data[index + 3] = 80              // Alpha
          }
        }
      }

      ctx.putImageData(imageData, 0, 0)
    },
    drawScreen(ctx) {
      const height = ctx.canvas.height

      // 屏幕线
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(this.screenX, 50)
      ctx.lineTo(this.screenX, height - 50)
      ctx.stroke()

      // 屏幕标签
      ctx.fillStyle = '#f59e0b'
      ctx.font = '14px sans-serif'
      ctx.fillText('观察屏', this.screenX - 20, height - 30)
    },
    drawIntensity(ctx) {
      const height = ctx.canvas.height
      const intensityWidth = 100
      const startX = this.screenX + 20

      // 绘制强度分布背景
      ctx.fillStyle = 'rgba(30, 41, 59, 0.8)'
      ctx.fillRect(startX, 50, intensityWidth, height - 100)

      // 计算并绘制强度曲线
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 2
      ctx.beginPath()

      for (let y = 50; y <= height - 50; y++) {
        const d1 = Math.sqrt(Math.pow(this.screenX - this.source1X, 2) + Math.pow(y - this.sourceY, 2))
        const d2 = Math.sqrt(Math.pow(this.screenX - this.source2X, 2) + Math.pow(y - this.sourceY, 2))

        const k = (2 * Math.PI) / (this.wavelength * 20)
        const phi1 = k * d1
        const phi2 = k * d2 + (this.phaseDifference * Math.PI / 180)

        const amplitude = Math.cos(phi1) + Math.cos(phi2)
        const intensity = Math.pow(amplitude / 2, 2)

        const x = startX + intensity * intensityWidth * 0.8
        if (y === 50) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
      ctx.stroke()

      // 填充强度区域
      ctx.fillStyle = 'rgba(245, 158, 11, 0.3)'
      ctx.lineTo(startX, height - 50)
      ctx.lineTo(startX, 50)
      ctx.closePath()
      ctx.fill()

      // 标签
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '10px sans-serif'
      ctx.fillText('强度', startX + 35, 45)
    },
    drawLegend(ctx) {
      const width = ctx.canvas.width

      ctx.fillStyle = '#3b82f6'
      ctx.beginPath()
      ctx.arc(width - 140, 30, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#e2e8f0'
      ctx.font = '12px sans-serif'
      ctx.fillText('波源 S₁', width - 130, 35)

      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.arc(width - 60, 30, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#e2e8f0'
      ctx.fillText('波源 S₂', width - 50, 35)
    },
    animate(currentTime) {
      if (!this.lastTime) this.lastTime = currentTime
      const deltaTime = (currentTime - this.lastTime) / 1000
      this.lastTime = currentTime

      // 更新时间
      this.time += deltaTime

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
      this.time = 0
      this.lastTime = 0
      this.stopAnimation()
      this.isPlaying = false
      this.sourceDistance = 4
      this.wavelength = 1.5
      this.phaseDifference = 0
      this.draw()
    }
  }
}
</script>

<style scoped>
.em-interference {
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
  background: #0f172a;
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
