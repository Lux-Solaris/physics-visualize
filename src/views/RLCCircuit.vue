<template>
  <div class="rlc-circuit">
    <header class="header">
      <div class="container">
        <router-link to="/electricity" class="back">← 返回电学</router-link>
        <h1>RLC电路</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="content">
          <div class="simulation">
            <canvas ref="canvas"></canvas>
            <div class="info">
              <div class="info-item">
                <span class="label">谐振频率:</span>
                <span class="value">{{ resonantFrequency.toFixed(2) }} Hz</span>
              </div>
              <div class="info-item">
                <span class="label">阻尼系数:</span>
                <span class="value">{{ dampingRatio.toFixed(3) }}</span>
              </div>
              <div class="info-item">
                <span class="label">品质因数:</span>
                <span class="value">{{ qualityFactor.toFixed(2) }}</span>
              </div>
              <div class="info-item">
                <span class="label">时间:</span>
                <span class="value">{{ elapsedTime.toFixed(2) }} s</span>
              </div>
            </div>
          </div>

          <div class="controls">
            <h3>参数控制</h3>
            <div class="buttons main-buttons">
              <button @click="togglePlay" :class="{ playing: isPlaying }">
                {{ isPlaying ? '暂停' : '开始' }}
              </button>
              <button @click="toggleSlowMotion" :class="{ active: isSlowMotion }">
                {{ isSlowMotion ? '正常速度' : '慢放' }}
              </button>
            </div>
            <div class="control-group">
              <label>
                电阻 R (Ω): {{ resistance }}
                <input type="range" v-model.number="resistance" min="1" max="100" step="1">
              </label>
            </div>
            <div class="control-group">
              <label>
                电感 L (mH): {{ inductance }}
                <input type="range" v-model.number="inductance" min="1" max="100" step="1">
              </label>
            </div>
            <div class="control-group">
              <label>
                电容 C (μF): {{ capacitance }}
                <input type="range" v-model.number="capacitance" min="1" max="100" step="1">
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
            <p>谐振频率:</p>
            <p class="math">f₀ = 1 / (2π√(LC))</p>
          </div>
          <div class="formula">
            <p>阻尼系数:</p>
            <p class="math">ζ = R / (2) · √(C/L)</p>
          </div>
          <div class="formula">
            <p>品质因数:</p>
            <p class="math">Q = 1 / (2ζ)</p>
          </div>
          <div class="explanation">
            <h4>电路类型:</h4>
            <ul>
              <li><strong>欠阻尼 (ζ < 1):</strong> 振荡逐渐衰减</li>
              <li><strong>临界阻尼 (ζ = 1):</strong> 最快回到平衡</li>
              <li><strong>过阻尼 (ζ > 1):</strong> 无振荡，缓慢回到平衡</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'RLCCircuit',
  data() {
    return {
      resistance: 10,
      inductance: 50,
      capacitance: 10,
      isPlaying: false,
      isSlowMotion: false,
      animationId: null,
      time: 0,
      resonantFrequency: 0,
      dampingRatio: 0,
      qualityFactor: 0,
      canvasWidth: 600,
      canvasHeight: 400,
      dpr: 1,
      waveformHistory: [],
      maxHistoryLength: 600,
      normalSpeed: 0.002,
      slowSpeed: 0.0004,
      elapsedTime: 0
    }
  },
  computed: {
    displayTime() {
      return this.elapsedTime.toFixed(2)
    }
  },
  mounted() {
    this.initCanvas()
    this.calculate()
    this.draw()
    window.addEventListener('resize', this.handleResize)
  },
  beforeUnmount() {
    this.stopAnimation()
    window.removeEventListener('resize', this.handleResize)
  },
  methods: {
    initCanvas() {
      const canvas = this.$refs.canvas
      const container = canvas.parentElement
      this.dpr = window.devicePixelRatio || 1
      this.canvasWidth = container.clientWidth - 48
      this.canvasHeight = 400
      
      canvas.width = this.canvasWidth * this.dpr
      canvas.height = this.canvasHeight * this.dpr
      canvas.style.width = this.canvasWidth + 'px'
      canvas.style.height = this.canvasHeight + 'px'
      
      const ctx = canvas.getContext('2d')
      ctx.scale(this.dpr, this.dpr)
    },
    handleResize() {
      this.initCanvas()
      this.draw()
    },
    calculate() {
      const L = this.inductance * 1e-3
      const C = this.capacitance * 1e-6
      const R = this.resistance

      this.resonantFrequency = 1 / (2 * Math.PI * Math.sqrt(L * C))
      this.dampingRatio = R / 2 * Math.sqrt(C / L)
      this.qualityFactor = this.dampingRatio > 0 ? 1 / (2 * this.dampingRatio) : Infinity
    },
    getAmplitude(t) {
      const omega0 = 2 * Math.PI * this.resonantFrequency
      
      if (this.dampingRatio < 1) {
        const dampedOmega = omega0 * Math.sqrt(1 - this.dampingRatio * this.dampingRatio)
        return Math.exp(-this.dampingRatio * omega0 * t) * Math.cos(dampedOmega * t)
      } else if (this.dampingRatio === 1) {
        return (1 + omega0 * t) * Math.exp(-omega0 * t)
      } else {
        const sqrtTerm = Math.sqrt(this.dampingRatio * this.dampingRatio - 1)
        return Math.exp(-this.dampingRatio * omega0 * t) * (
          Math.cosh(omega0 * sqrtTerm * t) - 
          this.dampingRatio / sqrtTerm * Math.sinh(omega0 * sqrtTerm * t)
        )
      }
    },
    draw() {
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const width = this.canvasWidth
      const height = this.canvasHeight
      const centerY = height / 2

      ctx.clearRect(0, 0, width, height)

      ctx.fillStyle = '#f8fafc'
      ctx.fillRect(0, 0, width, height)

      ctx.strokeStyle = '#e2e8f0'
      ctx.lineWidth = 1
      for (let y = 0; y < height; y += 50) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(width, y)
        ctx.stroke()
      }
      for (let x = 0; x < width; x += 50) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, height)
        ctx.stroke()
      }

      ctx.strokeStyle = '#94a3b8'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, centerY)
      ctx.lineTo(width, centerY)
      ctx.stroke()

      const scale = 120
      const timeScale = 0.02

      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 2.5
      ctx.beginPath()

      for (let i = 0; i < this.waveformHistory.length; i++) {
        const amplitude = this.waveformHistory[i]
        const x = i
        const y = centerY - amplitude * scale
        
        if (i === 0) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
      ctx.stroke()

      if (this.waveformHistory.length > 0) {
        const lastAmplitude = this.waveformHistory[this.waveformHistory.length - 1]
        ctx.fillStyle = '#ef4444'
        ctx.beginPath()
        ctx.arc(this.waveformHistory.length - 1, centerY - lastAmplitude * scale, 6, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.fillStyle = '#1e40af'
      ctx.font = 'bold 14px sans-serif'
      ctx.fillText('电流 I(t)', 10, 25)

      this.drawCircuit(ctx, width - 120, 80)
    },
    drawCircuit(ctx, x, y) {
      const scale = 0.8

      ctx.save()
      ctx.translate(x, y)
      ctx.scale(scale, scale)

      ctx.strokeStyle = '#374151'
      ctx.lineWidth = 2
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'

      const w = 200
      const h = 100

      ctx.beginPath()
      ctx.moveTo(-w/2, -h/2)
      ctx.lineTo(w/2, -h/2)
      ctx.lineTo(w/2, h/2)
      ctx.lineTo(-w/2, h/2)
      ctx.lineTo(-w/2, -h/2)
      ctx.stroke()

      ctx.fillStyle = '#f59e0b'
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 2.5
      const resistorX = 0
      const resistorY = -h/2
      ctx.beginPath()
      ctx.moveTo(resistorX - 30, resistorY)
      for (let i = 0; i < 6; i++) {
        ctx.lineTo(resistorX - 20 + i * 10, resistorY + (i % 2 === 0 ? -8 : 8))
      }
      ctx.lineTo(resistorX + 30, resistorY)
      ctx.stroke()
      
      ctx.fillStyle = '#f59e0b'
      ctx.font = 'bold 14px sans-serif'
      ctx.fillText('R', resistorX - 5, resistorY - 15)

      ctx.strokeStyle = '#10b981'
      ctx.lineWidth = 2.5
      const inductorX = w/2
      const inductorY = 0
      ctx.beginPath()
      ctx.moveTo(inductorX, -h/2 + 10)
      for (let i = 0; i < 4; i++) {
        ctx.arc(inductorX, -h/2 + 20 + i * 15, 7, -Math.PI/2, Math.PI/2, false)
      }
      ctx.lineTo(inductorX, h/2 - 10)
      ctx.stroke()
      
      ctx.fillStyle = '#10b981'
      ctx.font = 'bold 14px sans-serif'
      ctx.fillText('L', inductorX + 10, inductorY + 5)

      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 2.5
      const capacitorX = 0
      const capacitorY = h/2
      ctx.beginPath()
      ctx.moveTo(capacitorX - 30, capacitorY)
      ctx.lineTo(capacitorX - 6, capacitorY)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(capacitorX - 6, capacitorY - 12)
      ctx.lineTo(capacitorX - 6, capacitorY + 12)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(capacitorX + 6, capacitorY - 12)
      ctx.lineTo(capacitorX + 6, capacitorY + 12)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(capacitorX + 6, capacitorY)
      ctx.lineTo(capacitorX + 30, capacitorY)
      ctx.stroke()
      
      ctx.fillStyle = '#3b82f6'
      ctx.font = 'bold 14px sans-serif'
      ctx.fillText('C', capacitorX - 5, capacitorY + 25)

      ctx.restore()
    },
    animate() {
      const speed = this.isSlowMotion ? this.slowSpeed : this.normalSpeed
      this.time += speed
      this.elapsedTime = this.time
      
      const amplitude = this.getAmplitude(this.time)
      this.waveformHistory.push(amplitude)
      
      if (this.waveformHistory.length > this.maxHistoryLength) {
        this.waveformHistory.shift()
      }
      
      this.draw()

      if (this.isPlaying) {
        this.animationId = requestAnimationFrame(this.animate)
      }
    },
    togglePlay() {
      this.isPlaying = !this.isPlaying
      if (this.isPlaying) {
        this.time = 0
        this.elapsedTime = 0
        this.waveformHistory = []
        this.animationId = requestAnimationFrame(this.animate)
      } else {
        this.stopAnimation()
      }
    },
    toggleSlowMotion() {
      this.isSlowMotion = !this.isSlowMotion
    },
    stopAnimation() {
      if (this.animationId) {
        cancelAnimationFrame(this.animationId)
        this.animationId = null
      }
    },
    reset() {
      this.stopAnimation()
      this.isPlaying = false
      this.time = 0
      this.elapsedTime = 0
      this.waveformHistory = []
      this.resistance = 10
      this.inductance = 50
      this.capacitance = 10
      this.calculate()
      this.draw()
    }
  },
  watch: {
    resistance() {
      this.calculate()
      if (!this.isPlaying) {
        this.waveformHistory = []
        this.draw()
      }
    },
    inductance() {
      this.calculate()
      if (!this.isPlaying) {
        this.waveformHistory = []
        this.draw()
      }
    },
    capacitance() {
      this.calculate()
      if (!this.isPlaying) {
        this.waveformHistory = []
        this.draw()
      }
    }
  }
}
</script>

<style scoped>
.rlc-circuit {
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
  grid-template-columns: repeat(4, 1fr);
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
  background: #f43f5e;
  cursor: pointer;
}

.control-group input[type="range"]::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #f43f5e;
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

button.active {
  background: #3b82f6;
  color: white;
}

button.active:hover {
  background: #2563eb;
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

@media (max-width: 900px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
