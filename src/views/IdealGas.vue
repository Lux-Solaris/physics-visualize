<template>
  <div class="ideal-gas">
    <header class="header">
      <div class="container">
        <router-link to="/thermodynamics" class="back">← 返回热学</router-link>
        <h1>理想气体</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="content">
          <div class="simulation">
            <canvas ref="canvas" width="600" height="400"></canvas>
            <div class="info">
              <div class="info-item">
                <span class="label">压强:</span>
                <span class="value">{{ pressure.toFixed(0) }} Pa</span>
              </div>
              <div class="info-item">
                <span class="label">体积:</span>
                <span class="value">{{ volume.toFixed(4) }} m³</span>
              </div>
              <div class="info-item">
                <span class="label">温度:</span>
                <span class="value">{{ temperature.toFixed(1) }} K</span>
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
                物质的量 (mol): {{ moles }}
                <input type="range" v-model.number="moles" min="0.1" max="5" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                温度 (K): {{ temperature }}
                <input type="range" v-model.number="temperature" min="200" max="800" step="10">
              </label>
            </div>
            <div class="control-group">
              <label>
                体积 (m³): {{ volume }}
                <input type="range" v-model.number="volume" min="0.001" max="0.02" step="0.001">
              </label>
            </div>

            <div class="process-type">
              <h4>过程类型:</h4>
              <div class="process-buttons">
                <button @click="setProcess('isothermal')" :class="{ active: processType === 'isothermal' }">
                  等温
                </button>
                <button @click="setProcess('isobaric')" :class="{ active: processType === 'isobaric' }">
                  等压
                </button>
                <button @click="setProcess('isochoric')" :class="{ active: processType === 'isochoric' }">
                  等容
                </button>
                <button @click="setProcess('adiabatic')" :class="{ active: processType === 'adiabatic' }">
                  绝热
                </button>
              </div>
            </div>

            <div class="buttons">
              <button @click="reset">重置</button>
            </div>
          </div>
        </div>

        <div class="theory">
          <h3>理论说明</h3>
          <div class="formula">
            <p>理想气体状态方程:</p>
            <p class="math">PV = nRT</p>
          </div>
          <div class="formula">
            <p>气体常数:</p>
            <p class="math">R = 8.314 J/(mol·K)</p>
          </div>
          <div class="processes">
            <h4>四种热力学过程:</h4>
            <ol>
              <li><strong>等温过程:</strong> 温度不变，PV = 常数</li>
              <li><strong>等压过程:</strong> 压强不变，V/T = 常数</li>
              <li><strong>等容过程:</strong> 体积不变，P/T = 常数</li>
              <li><strong>绝热过程:</strong> 无热交换，PV^γ = 常数 (γ = 1.4)</li>
            </ol>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'IdealGas',
  data() {
    return {
      R: 8.314,
      gamma: 1.4,
      moles: 1,
      temperature: 300,
      volume: 0.01,
      pressure: 0,
      processType: 'isothermal',
      isPlaying: false,
      animationId: null,
      progress: 0,
      initialPressure: 0,
      initialVolume: 0,
      initialTemperature: 0,
      pvHistory: []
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
    calculatePressure() {
      this.pressure = (this.moles * this.R * this.temperature) / this.volume
    },
    setProcess(type) {
      if (this.processType === type) {
        this.processType = null
      } else {
        this.processType = type
      }
      this.reset()
    },
    draw() {
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      const padding = 60

      ctx.clearRect(0, 0, width, height)

      const maxV = 0.025
      const maxP = 2000000

      const scaleX = (width - padding * 2) / maxV
      const scaleY = (height - padding * 2) / maxP

      ctx.strokeStyle = '#e5e7eb'
      ctx.lineWidth = 1

      ctx.beginPath()
      ctx.moveTo(padding, height - padding)
      ctx.lineTo(width - padding, height - padding)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(padding, height - padding)
      ctx.lineTo(padding, padding)
      ctx.stroke()

      ctx.fillStyle = '#374151'
      ctx.font = '14px sans-serif'
      ctx.fillText('体积 V (m³)', width / 2 - 40, height - 20)

      ctx.save()
      ctx.translate(20, height / 2)
      ctx.rotate(-Math.PI / 2)
      ctx.fillText('压强 P (Pa)', -30, 0)
      ctx.restore()

      const processColors = {
        isothermal: '#f97316',
        isobaric: '#3b82f6',
        isochoric: '#10b981',
        adiabatic: '#8b5cf6'
      }

      if (this.processType) {
        ctx.strokeStyle = processColors[this.processType]
        ctx.lineWidth = 3
        ctx.beginPath()

        const steps = 100
        for (let i = 0; i <= steps; i++) {
          const t = i / steps
          let V, P

          if (this.processType === 'isothermal') {
            V = this.initialVolume * (0.5 + t * 1.5)
            P = this.initialPressure * this.initialVolume / V
          } else if (this.processType === 'isobaric') {
            V = this.initialVolume * (0.5 + t * 1.5)
            P = this.initialPressure
          } else if (this.processType === 'isochoric') {
            V = this.initialVolume
            P = this.initialPressure * (0.5 + t * 1.5)
          } else if (this.processType === 'adiabatic') {
            V = this.initialVolume * (0.5 + t * 1.5)
            P = this.initialPressure * Math.pow(this.initialVolume / V, this.gamma)
          }

          const x = padding + V * scaleX
          const y = height - padding - P * scaleY

          if (i === 0) {
            ctx.moveTo(x, y)
          } else {
            ctx.lineTo(x, y)
          }
        }
        ctx.stroke()
      }

      const currentX = padding + this.volume * scaleX
      const currentY = height - padding - this.pressure * scaleY

      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.arc(currentX, currentY, 8, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#1f2937'
      ctx.font = '12px sans-serif'
      ctx.fillText(`(${this.volume.toFixed(4)}, ${(this.pressure / 1000).toFixed(1)}k)`, currentX + 15, currentY - 15)

      this.drawParticles(ctx, width, height)
    },
    drawParticles(ctx, width, height) {
      const centerX = width / 2
      const centerY = height / 2
      const particleCount = Math.floor(this.moles * 20)
      const speed = Math.sqrt(this.temperature) / 50

      ctx.fillStyle = '#f97316'
      for (let i = 0; i < particleCount; i++) {
        const angle = (i / particleCount) * Math.PI * 2 + this.progress * speed
        const radius = 50 + this.volume * 5000
        const x = centerX + Math.cos(angle) * radius
        const y = centerY + Math.sin(angle) * radius

        ctx.beginPath()
        ctx.arc(x, y, 4, 0, Math.PI * 2)
        ctx.fill()
      }
    },
    animate() {
      this.progress += 0.01
      if (this.progress >= 1) {
        this.progress = 0
      }

      const t = this.progress

      if (this.processType === 'isothermal') {
        this.volume = this.initialVolume * (0.5 + t * 1.5)
        this.calculatePressure()
      } else if (this.processType === 'isobaric') {
        this.volume = this.initialVolume * (0.5 + t * 1.5)
        this.temperature = this.initialTemperature * (this.volume / this.initialVolume)
        this.calculatePressure()
      } else if (this.processType === 'isochoric') {
        this.temperature = this.initialTemperature * (0.5 + t * 1.5)
        this.calculatePressure()
      } else if (this.processType === 'adiabatic') {
        this.volume = this.initialVolume * (0.5 + t * 1.5)
        this.temperature = this.initialTemperature * Math.pow(this.initialVolume / this.volume, this.gamma - 1)
        this.calculatePressure()
      }

      this.draw()

      if (this.isPlaying) {
        this.animationId = requestAnimationFrame(this.animate)
      }
    },
    togglePlay() {
      this.isPlaying = !this.isPlaying
      if (this.isPlaying) {
        this.initialVolume = this.volume
        this.initialTemperature = this.temperature
        this.initialPressure = this.pressure
        this.progress = 0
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
      this.progress = 0
      this.initialVolume = 0.01
      this.initialTemperature = 300
      this.volume = this.initialVolume
      this.temperature = this.initialTemperature
      this.calculatePressure()
      this.initialPressure = this.pressure
      this.draw()
    }
  },
  watch: {
    moles() {
      this.calculatePressure()
      this.draw()
    },
    temperature() {
      this.calculatePressure()
      this.draw()
    },
    volume() {
      this.calculatePressure()
      this.draw()
    }
  }
}
</script>

<style scoped>
.ideal-gas {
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
  background: #f97316;
  cursor: pointer;
}

.control-group input[type="range"]::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #f97316;
  cursor: pointer;
}

.process-type {
  margin-bottom: 1.5rem;
}

.process-type h4 {
  font-size: 0.875rem;
  color: #374151;
  margin-bottom: 0.75rem;
}

.process-buttons {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
}

.process-buttons button {
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  background: #e5e7eb;
  color: #374151;
  transition: all 0.2s;
}

.process-buttons button:hover {
  background: #d1d5db;
}

.process-buttons button.active {
  background: #f97316;
  color: white;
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

button:first-child {
  background: #f97316;
  color: white;
}

button:first-child:hover {
  background: #ea580c;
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

.processes {
  margin-top: 2rem;
}

.processes h4 {
  font-size: 1.125rem;
  color: #1f2937;
  margin-bottom: 1rem;
}

.processes ol {
  padding-left: 1.5rem;
}

.processes li {
  color: #374151;
  font-size: 0.875rem;
  margin-bottom: 0.75rem;
  line-height: 1.5;
}

.processes strong {
  color: #1f2937;
}

@media (max-width: 1024px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
