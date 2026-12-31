<template>
  <div class="carnot-cycle">
    <header class="header">
      <div class="container">
        <router-link to="/thermodynamics" class="back">← 返回热学</router-link>
        <h1>卡诺热机</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="content">
          <div class="simulation">
            <canvas ref="canvas" width="600" height="500"></canvas>
            <div class="info">
              <div class="info-item">
                <span class="label">热机效率:</span>
                <span class="value">{{ (efficiency * 100).toFixed(1) }}%</span>
              </div>
              <div class="info-item">
                <span class="label">做功:</span>
                <span class="value">{{ workDone.toFixed(2) }} J</span>
              </div>
              <div class="info-item">
                <span class="label">当前阶段:</span>
                <span class="value phase-tag" :style="{ 
                  borderColor: phaseColor, 
                  backgroundColor: phaseBgColor 
                }">
                  {{ currentPhase }}
                </span>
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
                高温 (K): {{ highTemp }}
                <input type="range" v-model.number="highTemp" min="300" max="1000" step="10">
              </label>
            </div>
            <div class="control-group">
              <label>
                低温 (K): {{ lowTemp }}
                <input type="range" v-model.number="lowTemp" min="200" max="500" step="10">
              </label>
            </div>
            <div class="control-group">
              <label>
                初始体积 (m³): {{ initialVolume }}
                <input type="range" v-model.number="initialVolume" min="0.001" max="0.01" step="0.001">
              </label>
            </div>
            <div class="control-group">
              <label>
                压缩比: {{ compressionRatio }}
                <input type="range" v-model.number="compressionRatio" min="1.5" max="5" step="0.1">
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
            <p>卡诺循环效率:</p>
            <p class="math">η = 1 - T_L / T_H</p>
          </div>
          <div class="formula">
            <p>理想气体状态方程:</p>
            <p class="math">PV = nRT</p>
          </div>
          <div class="phases">
            <h4>四个过程:</h4>
            <ol>
              <li><strong>等温膨胀:</strong> 高温热源吸热，体积增大</li>
              <li><strong>绝热膨胀:</strong> 温度降低，体积继续增大</li>
              <li><strong>等温压缩:</strong> 向低温热源放热，体积减小</li>
              <li><strong>绝热压缩:</strong> 温度升高，体积继续减小</li>
            </ol>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'CarnotCycle',
  data() {
    return {
      highTemp: 500,
      lowTemp: 300,
      initialVolume: 0.005,
      compressionRatio: 2,
      isPlaying: false,
      animationId: null,
      progress: 0,
      efficiency: 0,
      workDone: 0,
      currentPhase: '准备',
      cycleData: []
    }
  },
  computed: {
    phaseColor() {
      const colorMap = {
        '等温膨胀': '#3b82f6',
        '绝热膨胀': '#10b981',
        '等温压缩': '#f97316',
        '绝热压缩': '#8b5cf6',
        '准备': '#6b7280'
      }
      return colorMap[this.currentPhase] || '#6b7280'
    },
    phaseBgColor() {
      const colorMap = {
        '等温膨胀': '#dbeafe',
        '绝热膨胀': '#d1fae5',
        '等温压缩': '#ffedd5',
        '绝热压缩': '#ede9fe',
        '准备': '#f3f4f6'
      }
      return colorMap[this.currentPhase] || '#f3f4f6'
    }
  },
  mounted() {
    this.reset()
  },
  beforeUnmount() {
    this.stopAnimation()
  },
  methods: {
    calculateCycle() {
      const R = 8.314
      const gamma = 1.4
      const n = 1

      const V1 = this.initialVolume
      const V2 = V1 * this.compressionRatio
      const V3 = V2 * Math.pow(this.highTemp / this.lowTemp, 1 / (gamma - 1))
      const V4 = V1 * Math.pow(this.highTemp / this.lowTemp, 1 / (gamma - 1))

      const P1 = n * R * this.highTemp / V1
      const P2 = n * R * this.highTemp / V2
      const P3 = n * R * this.lowTemp / V3
      const P4 = n * R * this.lowTemp / V4

      this.efficiency = 1 - this.lowTemp / this.highTemp
      this.workDone = n * R * (this.highTemp - this.lowTemp) * Math.log(V2 / V1)

      this.cycleData = [
        { V: V1, P: P1, T: this.highTemp, phase: '等温膨胀' },
        { V: V2, P: P2, T: this.highTemp, phase: '绝热膨胀' },
        { V: V3, P: P3, T: this.lowTemp, phase: '等温压缩' },
        { V: V4, P: P4, T: this.lowTemp, phase: '绝热压缩' }
      ]
    },
    getCurrentState() {
      const R = 8.314
      const gamma = 1.4
      const n = 1

      const totalSteps = 100
      const step = this.progress * totalSteps

      if (step < 1) {
        this.currentPhase = '准备'
        const current = this.cycleData[0]
        return { V: current.V, P: current.P }
      }

      const phaseIndex = Math.floor(step / 25)
      const phaseProgress = (step % 25) / 25

      const current = this.cycleData[phaseIndex]
      const next = this.cycleData[(phaseIndex + 1) % 4]

      let V, P

      if (phaseIndex === 0) {
        this.currentPhase = '等温膨胀'
        V = current.V + (next.V - current.V) * phaseProgress
        P = n * R * this.highTemp / V
      } else if (phaseIndex === 1) {
        this.currentPhase = '绝热膨胀'
        V = current.V + (next.V - current.V) * phaseProgress
        P = current.P * Math.pow(current.V / V, gamma)
      } else if (phaseIndex === 2) {
        this.currentPhase = '等温压缩'
        V = current.V + (next.V - current.V) * phaseProgress
        P = n * R * this.lowTemp / V
      } else {
        this.currentPhase = '绝热压缩'
        V = current.V + (next.V - current.V) * phaseProgress
        P = current.P * Math.pow(current.V / V, gamma)
      }

      return { V, P }
    },
    draw() {
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      const padding = 60

      ctx.clearRect(0, 0, width, height)

      const maxV = Math.max(...this.cycleData.map(d => d.V)) * 1.2
      const maxP = Math.max(...this.cycleData.map(d => d.P)) * 1.2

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

      ctx.lineWidth = 3

      const R = 8.314
      const gamma = 1.4
      const n = 1

      const stepsPerPhase = 25

      const phaseColors = ['#3b82f6', '#10b981', '#f97316', '#8b5cf6']

      for (let phase = 0; phase < 4; phase++) {
        ctx.strokeStyle = phaseColors[phase]
        ctx.beginPath()

        const current = this.cycleData[phase]
        const next = this.cycleData[(phase + 1) % 4]

        const startX = padding + current.V * scaleX
        const startY = height - padding - current.P * scaleY
        ctx.moveTo(startX, startY)

        for (let i = 1; i <= stepsPerPhase; i++) {
          const tempPhaseProgress = i / stepsPerPhase

          let V, P

          if (phase === 0) {
            V = current.V + (next.V - current.V) * tempPhaseProgress
            P = n * R * this.highTemp / V
          } else if (phase === 1) {
            V = current.V + (next.V - current.V) * tempPhaseProgress
            P = current.P * Math.pow(current.V / V, gamma)
          } else if (phase === 2) {
            V = current.V + (next.V - current.V) * tempPhaseProgress
            P = n * R * this.lowTemp / V
          } else {
            V = current.V + (next.V - current.V) * tempPhaseProgress
            P = current.P * Math.pow(current.V / V, gamma)
          }

          const x = padding + V * scaleX
          const y = height - padding - P * scaleY
          ctx.lineTo(x, y)
        }

        ctx.stroke()
      }

      const currentState = this.getCurrentState()
      const currentX = padding + currentState.V * scaleX
      const currentY = height - padding - currentState.P * scaleY

      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.arc(currentX, currentY, 8, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#1f2937'
      ctx.font = '12px sans-serif'
      ctx.fillText(`(${currentState.V.toFixed(4)}, ${currentState.P.toFixed(0)})`, currentX + 15, currentY - 15)
    },
    animate() {
      this.progress += 0.005
      if (this.progress >= 1) {
        this.progress = 0
      }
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
      this.progress = 0
      this.currentPhase = '准备'
      this.calculateCycle()
      this.draw()
    }
  },
  watch: {
    highTemp() { this.reset() },
    lowTemp() { this.reset() },
    initialVolume() { this.reset() },
    compressionRatio() { this.reset() }
  }
}
</script>

<style scoped>
.carnot-cycle {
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

.phase-tag {
  display: inline-block;
  padding: 0.5rem 1rem;
  border: 2px solid;
  border-radius: 0.5rem;
  font-weight: 600;
  font-size: 1.125rem;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.phase-tag:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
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
  background: #ef4444;
  cursor: pointer;
}

.control-group input[type="range"]::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ef4444;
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

button:first-child {
  background: #ef4444;
  color: white;
}

button:first-child:hover {
  background: #dc2626;
}

button:first-child.playing {
  background: #3b82f6;
}

button:first-child.playing:hover {
  background: #2563eb;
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

.phases {
  margin-top: 2rem;
}

.phases h4 {
  font-size: 1.125rem;
  color: #1f2937;
  margin-bottom: 1rem;
}

.phases ol {
  padding-left: 1.5rem;
}

.phases li {
  color: #374151;
  font-size: 0.875rem;
  margin-bottom: 0.75rem;
  line-height: 1.5;
}

.phases strong {
  color: #1f2937;
}

@media (max-width: 1024px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
