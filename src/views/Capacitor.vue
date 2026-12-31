<template>
  <div class="capacitor">
    <header class="header">
      <div class="container">
        <router-link to="/electricity" class="back">← 返回电学</router-link>
        <h1>电容器</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="content">
          <div class="simulation">
            <canvas ref="canvas" width="600" height="400"></canvas>
            <div class="info">
              <div class="info-item">
                <span class="label">电容:</span>
                <span class="value">{{ (capacitance * 1000000).toFixed(2) }} pF</span>
              </div>
              <div class="info-item">
                <span class="label">电荷:</span>
                <span class="value">{{ (charge * 1000).toFixed(2) }} nC</span>
              </div>
              <div class="info-item">
                <span class="label">电压:</span>
                <span class="value">{{ voltage.toFixed(2) }} V</span>
              </div>
              <div class="info-item">
                <span class="label">能量:</span>
                <span class="value">{{ energy.toFixed(2) }} μJ</span>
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
                极板面积 S (cm²): {{ plateArea }}
                <input type="range" v-model.number="plateArea" min="1" max="100" step="1">
              </label>
            </div>
            <div class="control-group">
              <label>
                极板间距 d (mm): {{ plateDistance }}
                <input type="range" v-model.number="plateDistance" min="0.1" max="10" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                介电常数 εr: {{ dielectricConstant }}
                <input type="range" v-model.number="dielectricConstant" min="1" max="10" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                电源电压 V₀ (V): {{ sourceVoltage }}
                <input type="range" v-model.number="sourceVoltage" min="0" max="100" step="1">
              </label>
            </div>

            <div class="process-type">
              <h4>操作:</h4>
              <div class="process-buttons">
                <button @click="setProcess('charging')" :class="{ active: processType === 'charging' }">
                  充电
                </button>
                <button @click="setProcess('discharging')" :class="{ active: processType === 'discharging' }">
                  放电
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
            <p>平行板电容器电容:</p>
            <p class="math">C = ε₀ · εr · S / d</p>
          </div>
          <div class="formula">
            <p>电荷:</p>
            <p class="math">Q = C · V</p>
          </div>
          <div class="formula">
            <p>储存能量:</p>
            <p class="math">E = (1/2) · C · V² = (1/2) · Q · V</p>
          </div>
          <div class="formula">
            <p>真空介电常数:</p>
            <p class="math">ε₀ = 8.854 × 10⁻¹² F/m</p>
          </div>
          <div class="explanation">
            <h4>现象说明:</h4>
            <ul>
              <li><strong>充电过程:</strong> 电荷逐渐积累，电压升高，能量存储</li>
              <li><strong>放电过程:</strong> 电荷逐渐释放，电压降低，能量释放</li>
              <li><strong>介电常数:</strong> 介电常数越大，电容越大</li>
              <li><strong>极板间距:</strong> 间距越小，电容越大</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'Capacitor',
  data() {
    return {
      plateArea: 50,
      plateDistance: 2,
      dielectricConstant: 1,
      sourceVoltage: 50,
      capacitance: 0,
      charge: 0,
      voltage: 0,
      energy: 0,
      processType: 'charging',
      isPlaying: false,
      animationId: null,
      time: 0,
      timeConstant: 0
    }
  },
  mounted() {
    this.calculateCapacitance()
    this.reset()
    this.draw()
  },
  beforeUnmount() {
    this.stopAnimation()
  },
  methods: {
    calculateCapacitance() {
      const epsilon0 = 8.854e-12
      const S = this.plateArea * 1e-4
      const d = this.plateDistance * 1e-3

      this.capacitance = epsilon0 * this.dielectricConstant * S / d * 1e6
      this.timeConstant = this.capacitance * 1e-6 * 100
    },
    setProcess(type) {
      this.processType = type
      this.time = 0
      this.draw()
    },
    calculatePhysics(t) {
      const targetVoltage = this.sourceVoltage

      if (this.processType === 'charging') {
        this.voltage = targetVoltage * (1 - Math.exp(-t / this.timeConstant))
        this.charge = this.capacitance * this.voltage
      } else {
        this.voltage = this.sourceVoltage * Math.exp(-t / this.timeConstant)
        this.charge = this.capacitance * this.voltage
      }

      this.energy = 0.5 * this.charge * this.voltage
    },
    draw() {
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      const centerX = width / 2
      const centerY = height / 2

      ctx.clearRect(0, 0, width, height)

      const plateWidth = 120
      const plateHeight = 150
      const plateSpacing = 60 + this.plateDistance * 10

      ctx.fillStyle = '#374151'
      ctx.fillRect(centerX - plateWidth / 2, centerY - plateSpacing / 2 - plateHeight, plateWidth, plateHeight)

      ctx.fillStyle = '#374151'
      ctx.fillRect(centerX - plateWidth / 2, centerY + plateSpacing / 2, plateWidth, plateHeight)

      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 2
      ctx.setLineDash([])

      const fieldLineCount = 15
      const fieldIntensity = this.voltage / this.sourceVoltage

      for (let i = 0; i < fieldLineCount; i++) {
        const x = centerX - plateWidth / 2 + (i + 0.5) * (plateWidth / fieldLineCount)
        
        ctx.globalAlpha = 0.3 + fieldIntensity * 0.7
        ctx.beginPath()
        ctx.moveTo(x, centerY - plateSpacing / 2)
        ctx.lineTo(x, centerY + plateSpacing / 2)
        ctx.stroke()

        const headLength = 6
        const headAngle = Math.PI / 6
        const arrowY = centerY

        ctx.fillStyle = '#3b82f6'
        ctx.beginPath()
        ctx.moveTo(x, arrowY)
        ctx.lineTo(
          x - headLength * Math.cos(Math.PI / 2 - headAngle),
          arrowY - headLength * Math.sin(Math.PI / 2 - headAngle)
        )
        ctx.lineTo(
          x - headLength * Math.cos(Math.PI / 2 + headAngle),
          arrowY - headLength * Math.sin(Math.PI / 2 + headAngle)
        )
        ctx.closePath()
        ctx.fill()
      }

      ctx.globalAlpha = 1

      const chargeCount = Math.floor(this.charge / 10)
      const chargeColor = this.processType === 'charging' ? '#f59e0b' : '#10b981'

      for (let i = 0; i < chargeCount && i < 20; i++) {
        const x = centerX - plateWidth / 2 + Math.random() * plateWidth
        const y = centerY - plateSpacing / 2 + Math.random() * plateSpacing

        ctx.fillStyle = chargeColor
        ctx.beginPath()
        ctx.arc(x, y, 3, 0, Math.PI * 2)
        ctx.fill()
      }

      const voltageBarHeight = (this.voltage / this.sourceVoltage) * 100
      ctx.fillStyle = '#3b82f6'
      ctx.fillRect(width - 80, centerY - 50, 20, voltageBarHeight)

      ctx.strokeStyle = '#1f2937'
      ctx.lineWidth = 2
      ctx.strokeRect(width - 80, centerY - 50, 20, 100)

      ctx.fillStyle = '#374151'
      ctx.font = '12px sans-serif'
      ctx.fillText('电压', width - 75, centerY - 60)
      ctx.fillText(`${this.voltage.toFixed(1)}V`, width - 75, centerY + voltageBarHeight - 10)

      ctx.fillStyle = '#ffffff'
      ctx.font = '14px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('正极板', centerX, centerY - plateSpacing / 2 - plateHeight / 2)
      ctx.fillText('负极板', centerX, centerY + plateSpacing / 2 + plateHeight / 2)
    },
    animate() {
      this.time += 0.05
      this.calculatePhysics(this.time)
      
      this.draw()

      if (this.isPlaying) {
        this.animationId = requestAnimationFrame(this.animate)
      }
    },
    togglePlay() {
      this.isPlaying = !this.isPlaying
      if (this.isPlaying) {
        this.time = 0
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
      this.voltage = 0
      this.charge = 0
      this.energy = 0
      this.draw()
    }
  },
  watch: {
    plateArea() {
      this.calculateCapacitance()
      this.draw()
    },
    plateDistance() {
      this.calculateCapacitance()
      this.draw()
    },
    dielectricConstant() {
      this.calculateCapacitance()
      this.draw()
    },
    sourceVoltage() {
      this.calculateCapacitance()
      this.draw()
    }
  }
}
</script>

<style scoped>
.capacitor {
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

.simulation canvas {
  width: 100%;
  height: auto;
  border: 1px solid #e5e7eb;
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
  background: #f59e0b;
  cursor: pointer;
}

.control-group input[type="range"]::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #f59e0b;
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
  grid-template-columns: repeat(2, 1fr);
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
  background: #f59e0b;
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
