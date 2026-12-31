<template>
  <div class="electromagnetic-induction">
    <header class="header">
      <div class="container">
        <router-link to="/electricity" class="back">← 返回电学</router-link>
        <h1>电磁感应</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="content">
          <div class="simulation">
            <canvas ref="canvas"></canvas>
            <div class="info">
              <div class="info-item">
                <span class="label">磁通量:</span>
                <span class="value">{{ magneticFlux.toFixed(2) }} mWb</span>
              </div>
              <div class="info-item">
                <span class="label">感应电动势:</span>
                <span class="value">{{ inducedEMF.toFixed(2) }} mV</span>
              </div>
              <div class="info-item">
                <span class="label">感应电流:</span>
                <span class="value">{{ inducedCurrent.toFixed(2) }} mA</span>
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
                磁场强度 B (T): {{ magneticField }}
                <input type="range" v-model.number="magneticField" min="0.1" max="5" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                线圈面积 A (cm²): {{ coilArea }}
                <input type="range" v-model.number="coilArea" min="1" max="100" step="1">
              </label>
            </div>
            <div class="control-group">
              <label>
                线圈匝数 N: {{ coilTurns }}
                <input type="range" v-model.number="coilTurns" min="1" max="100" step="1">
              </label>
            </div>
            <div class="control-group">
              <label>
                角速度 ω (rad/s): {{ angularVelocity }}
                <input type="range" v-model.number="angularVelocity" min="0.1" max="10" step="0.1">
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
            <p>法拉第电磁感应定律:</p>
            <p class="math">ε = -N · dΦ/dt</p>
          </div>
          <div class="formula">
            <p>磁通量:</p>
            <p class="math">Φ = B · A · cos(θ)</p>
          </div>
          <div class="formula">
            <p>感应电动势:</p>
            <p class="math">ε = N · B · A · ω · sin(ωt)</p>
          </div>
          <div class="formula">
            <p>楞次定律:</p>
            <p class="math">感应电流的方向总是阻碍磁通量的变化</p>
          </div>
          <div class="explanation">
            <h4>现象说明:</h4>
            <ul>
              <li><strong>磁通量变化:</strong> 线圈在磁场中旋转，磁通量周期性变化</li>
              <li><strong>感应电动势:</strong> 磁通量变化率越大，感应电动势越大</li>
              <li><strong>交流电产生:</strong> 持续旋转产生正弦交流电</li>
              <li><strong>楞次定律:</strong> 感应电流产生的磁场总是阻碍原磁场的变化</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'ElectromagneticInduction',
  data() {
    return {
      magneticField: 1,
      coilArea: 50,
      coilTurns: 10,
      angularVelocity: 2,
      isPlaying: false,
      animationId: null,
      time: 0,
      angle: 0,
      magneticFlux: 0,
      inducedEMF: 0,
      inducedCurrent: 0
    }
  },
  mounted() {
    this.resizeCanvas()
    this.calculate()
    this.draw()
    window.addEventListener('resize', this.handleResize)
  },
  beforeUnmount() {
    this.stopAnimation()
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    resizeCanvas() {
      const canvas = this.$refs.canvas
      if (!canvas) return
      
      const container = canvas.parentElement
      const containerWidth = container.clientWidth - 48
      const aspectRatio = 600 / 400
      
      canvas.width = Math.min(containerWidth, 800)
      canvas.height = canvas.width / aspectRatio
    },
    handleResize() {
      this.resizeCanvas()
      this.draw()
    },
    calculate() {
      const B = this.magneticField
      const A = this.coilArea * 1e-4
      const N = this.coilTurns
      const omega = this.angularVelocity
      const theta = this.angle

      this.magneticFlux = B * A * Math.cos(theta) * 1000
      this.inducedEMF = N * B * A * omega * Math.sin(theta) * 1000
      this.inducedCurrent = this.inducedEMF / 10
    },
    draw() {
      const canvas = this.$refs.canvas
      if (!canvas) {
        return
      }
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        return
      }
      const width = canvas.width
      const height = canvas.height
      const centerX = width / 2
      const centerY = height / 2

      ctx.clearRect(0, 0, width, height)

      this.drawMagneticField(ctx, centerX, centerY)
      this.drawCoil(ctx, centerX, centerY)
      this.drawGraph(ctx, centerX, centerY)
    },
    drawMagneticField(ctx, x, y) {
      const fieldLines = 8
      const spacing = 40

      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 2

      for (let i = 0; i < fieldLines; i++) {
        const lineY = y - 150 + i * spacing
        ctx.beginPath()
        ctx.moveTo(x - 200, lineY)
        ctx.lineTo(x + 200, lineY)
        ctx.stroke()

        ctx.fillStyle = '#3b82f6'
        ctx.font = 'bold 16px sans-serif'
        ctx.fillText('→', x - 220, lineY + 5)
      }

      ctx.fillStyle = '#374151'
      ctx.font = '14px sans-serif'
      ctx.fillText('磁场 B', x - 250, y - 170)
    },
    drawCoil(ctx, x, y) {
      const coilRadius = 40
      const coilWidth = 60
      const maxTurns = 20
      const displayTurns = Math.min(this.coilTurns, maxTurns)
      const spacing = 3

      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(this.angle)

      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 2

      for (let i = 0; i < displayTurns; i++) {
        const offset = (i - displayTurns / 2) * spacing
        ctx.beginPath()
        ctx.ellipse(offset, 0, coilWidth / 2, coilRadius / 2, 0, 0, Math.PI * 2)
        ctx.stroke()
      }

      ctx.restore()

      ctx.fillStyle = '#374151'
      ctx.font = '14px sans-serif'
      ctx.fillText(`线圈 (N=${this.coilTurns})`, x - 30, y + 80)
    },
    drawGraph(ctx, x, y) {
      const graphWidth = 180
      const graphHeight = 70
      const graphX = x - graphWidth / 2
      const graphY = y + 120

      ctx.strokeStyle = '#e5e7eb'
      ctx.lineWidth = 1
      ctx.strokeRect(graphX, graphY - graphHeight, graphWidth, graphHeight)

      ctx.strokeStyle = '#10b981'
      ctx.lineWidth = 2
      ctx.beginPath()

      for (let t = 0; t < graphWidth; t++) {
        const time = t / 20
        const flux = this.magneticField * this.coilArea * 1e-4 * Math.cos(time)
        const fluxY = graphY - graphHeight / 2 - flux * graphHeight * 2

        if (t === 0) {
          ctx.moveTo(graphX + t, fluxY)
        } else {
          ctx.lineTo(graphX + t, fluxY)
        }
      }
      ctx.stroke()

      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 2
      ctx.beginPath()

      for (let t = 0; t < graphWidth; t++) {
        const time = t / 20
        const emf = this.coilTurns * this.magneticField * this.coilArea * 1e-4 * this.angularVelocity * Math.sin(time)
        const emfY = graphY - graphHeight / 2 - emf * graphHeight * 2

        if (t === 0) {
          ctx.moveTo(graphX + t, emfY)
        } else {
          ctx.lineTo(graphX + t, emfY)
        }
      }
      ctx.stroke()

      ctx.fillStyle = '#10b981'
      ctx.font = '12px sans-serif'
      ctx.fillText('Φ', graphX - 20, graphY - graphHeight - 10)

      ctx.fillStyle = '#ef4444'
      ctx.fillText('ε', graphX - 20, graphY - graphHeight - 30)

      ctx.fillStyle = '#374151'
      ctx.fillText('磁通量 Φ 和感应电动势 ε', graphX, graphY + 20)
    },
    animate() {
      this.time += 0.05
      this.angle = this.angularVelocity * this.time
      this.calculate()
      this.draw()

      if (this.isPlaying) {
        this.animationId = requestAnimationFrame(this.animate)
      }
    },
    togglePlay() {
      this.isPlaying = !this.isPlaying
      if (this.isPlaying) {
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
      this.angle = 0
      this.magneticField = 1
      this.coilArea = 50
      this.coilTurns = 10
      this.angularVelocity = 2
      this.resizeCanvas()
      this.calculate()
      this.draw()
    }
  },
  watch: {
    magneticField() {
      this.calculate()
      this.draw()
    },
    coilArea() {
      this.calculate()
      this.draw()
    },
    coilTurns() {
      this.calculate()
      this.draw()
    },
    angularVelocity() {
      this.calculate()
      this.draw()
    }
  }
}
</script>

<style scoped>
.electromagnetic-induction {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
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
}

.back {
  color: #6b7280;
  font-size: 0.875rem;
  display: inline-block;
  margin-bottom: 0.5rem;
}

.back:hover {
  color: #3b82f6;
}

.header h1 {
  font-size: 1.5rem;
  color: #1f2937;
}

.main {
  flex: 1;
  padding: 2rem 1rem;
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
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  margin-bottom: 1rem;
  display: block;
}

.info {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.info-item {
  text-align: center;
}

.label {
  display: block;
  color: #6b7280;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
}

.value {
  display: block;
  color: #1f2937;
  font-size: 1.25rem;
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
  background: #8b5cf6;
  cursor: pointer;
}

.control-group input[type="range"]::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #8b5cf6;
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
}

button {
  background: #e5e7eb;
  color: #374151;
}

button:hover {
  background: #d1d5db;
}

button.playing {
  background: #ef4444;
  color: white;
}

button.playing:hover {
  background: #dc2626;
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
  margin-top: 2rem;
}

.explanation h4 {
  font-size: 1.125rem;
  color: #1f2937;
  margin-bottom: 1rem;
}

.explanation ul {
  padding-left: 1.5rem;
}

.explanation li {
  color: #374151;
  font-size: 0.875rem;
  margin-bottom: 0.75rem;
  line-height: 1.5;
}

.explanation strong {
  color: #1f2937;
}

@media (max-width: 1024px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
