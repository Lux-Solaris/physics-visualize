<template>
  <div class="refraction">
    <header class="header">
      <div class="container">
        <router-link to="/optics" class="back">← 返回光学</router-link>
        <h1>光的折射</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="content">
          <div class="simulation">
            <canvas ref="canvas" width="600" height="400"></canvas>
            <div class="info">
              <div class="info-item">
                <span class="label">入射角:</span>
                <span class="value">{{ incidentAngle.toFixed(1) }}°</span>
              </div>
              <div class="info-item">
                <span class="label">折射角:</span>
                <span class="value" :class="{ warning: isTotalReflection }">
                  {{ isTotalReflection ? '全反射' : refractionAngle.toFixed(1) + '°' }}
                </span>
              </div>
              <div class="info-item">
                <span class="label">临界角:</span>
                <span class="value">{{ criticalAngle.toFixed(1) }}°</span>
              </div>
            </div>
          </div>

          <div class="controls">
            <h3>参数控制</h3>
            <div class="control-group">
              <label>
                入射角 (°): {{ incidentAngle }}
                <input type="range" v-model.number="incidentAngle" min="0" max="89" step="1">
              </label>
            </div>
            <div class="control-group">
              <label>
                介质1折射率 n₁: {{ refractiveIndex1 }}
                <input type="range" v-model.number="refractiveIndex1" min="1" max="2.5" step="0.01">
              </label>
            </div>
            <div class="control-group">
              <label>
                介质2折射率 n₂: {{ refractiveIndex2 }}
                <input type="range" v-model.number="refractiveIndex2" min="1" max="2.5" step="0.01">
              </label>
            </div>

            <div class="medium-info">
              <div class="medium medium1">
                <div class="medium-label">介质 1</div>
                <div class="medium-value">n = {{ refractiveIndex1 }}</div>
              </div>
              <div class="medium medium2">
                <div class="medium-label">介质 2</div>
                <div class="medium-value">n = {{ refractiveIndex2 }}</div>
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
            <p>斯涅尔定律:</p>
            <p class="math">n₁ · sin(θ₁) = n₂ · sin(θ₂)</p>
          </div>
          <div class="formula">
            <p>折射角计算:</p>
            <p class="math">θ₂ = arcsin((n₁/n₂) · sin(θ₁))</p>
          </div>
          <div class="formula" v-if="refractiveIndex1 > refractiveIndex2">
            <p>临界角 (全反射条件):</p>
            <p class="math">θc = arcsin(n₂/n₁)</p>
          </div>
          <div class="explanation">
            <h4>现象说明:</h4>
            <ul>
              <li><strong>正常折射:</strong> 当光从光疏介质进入光密介质时，折射角小于入射角</li>
              <li><strong>远离法线:</strong> 当光从光密介质进入光疏介质时，折射角大于入射角</li>
              <li><strong>全反射:</strong> 当光从光密介质进入光疏介质且入射角大于临界角时，发生全反射</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'Refraction',
  data() {
    return {
      incidentAngle: 45,
      refractiveIndex1: 1.0,
      refractiveIndex2: 1.5,
      refractionAngle: 0,
      criticalAngle: 0,
      isTotalReflection: false
    }
  },
  mounted() {
    this.calculate()
    this.draw()
  },
  methods: {
    calculate() {
      const theta1 = this.incidentAngle * Math.PI / 180
      const sinTheta2 = (this.refractiveIndex1 / this.refractiveIndex2) * Math.sin(theta1)

      if (Math.abs(sinTheta2) > 1) {
        this.isTotalReflection = true
        this.refractionAngle = 0
      } else {
        this.isTotalReflection = false
        this.refractionAngle = Math.asin(sinTheta2) * 180 / Math.PI
      }

      if (this.refractiveIndex1 > this.refractiveIndex2) {
        this.criticalAngle = Math.asin(this.refractiveIndex2 / this.refractiveIndex1) * 180 / Math.PI
      } else {
        this.criticalAngle = 90
      }
    },
    draw() {
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      const centerX = width / 2
      const centerY = height / 2
      const rayLength = 200

      ctx.clearRect(0, 0, width, height)

      ctx.fillStyle = '#e0f2fe'
      ctx.fillRect(0, 0, width, centerY)

      ctx.fillStyle = '#fef3c7'
      ctx.fillRect(0, centerY, width, centerY - centerY)

      ctx.strokeStyle = '#94a3b8'
      ctx.lineWidth = 1
      ctx.setLineDash([5, 5])

      ctx.beginPath()
      ctx.moveTo(0, centerY)
      ctx.lineTo(width, centerY)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(centerX, 0)
      ctx.lineTo(centerX, height)
      ctx.stroke()

      ctx.setLineDash([])

      ctx.fillStyle = '#374151'
      ctx.font = '14px sans-serif'
      ctx.fillText('介质 1 (n₁)', 20, centerY - 20)
      ctx.fillText('介质 2 (n₂)', 20, centerY + 40)

      const theta1 = this.incidentAngle * Math.PI / 180
      const incidentX = centerX - rayLength * Math.sin(theta1)
      const incidentY = centerY - rayLength * Math.cos(theta1)

      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(incidentX, incidentY)
      ctx.lineTo(centerX, centerY)
      ctx.stroke()

      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.arc(incidentX, incidentY, 6, 0, Math.PI * 2)
      ctx.fill()

      if (this.isTotalReflection) {
        const reflectedX = centerX + rayLength * Math.sin(theta1)
        const reflectedY = centerY - rayLength * Math.cos(theta1)

        ctx.strokeStyle = '#f59e0b'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(centerX, centerY)
        ctx.lineTo(reflectedX, reflectedY)
        ctx.stroke()

        ctx.fillStyle = '#f59e0b'
        ctx.beginPath()
        ctx.arc(reflectedX, reflectedY, 6, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = '#f59e0b'
        ctx.font = 'bold 16px sans-serif'
        ctx.fillText('全反射!', centerX + 20, centerY - 20)
      } else {
        const theta2 = this.refractionAngle * Math.PI / 180
        const refractedX = centerX + rayLength * Math.sin(theta2)
        const refractedY = centerY + rayLength * Math.cos(theta2)

        ctx.strokeStyle = '#3b82f6'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(centerX, centerY)
        ctx.lineTo(refractedX, refractedY)
        ctx.stroke()

        ctx.fillStyle = '#3b82f6'
        ctx.beginPath()
        ctx.arc(refractedX, refractedY, 6, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.fillStyle = '#374151'
      ctx.font = '12px sans-serif'
      ctx.fillText('入射角 θ₁', centerX - 80, centerY - 30)
      ctx.fillText('折射角 θ₂', centerX + 20, centerY + 40)

      this.drawAngleArc(ctx, centerX, centerY, -theta1, -Math.PI / 2, '#ef4444', 'θ₁')

      if (!this.isTotalReflection) {
        const theta2 = this.refractionAngle * Math.PI / 180
        this.drawAngleArc(ctx, centerX, centerY, -theta2, Math.PI / 2, '#3b82f6', 'θ₂')
      }
    },
    drawAngleArc(ctx, centerX, centerY, angle, startAngle, color, label) {
      const radius = 40
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(centerX, centerY, radius, startAngle, startAngle + angle, angle < 0)
      ctx.stroke()

      const labelRadius = radius + 20
      const labelAngle = startAngle + angle / 2
      const labelX = centerX + labelRadius * Math.cos(labelAngle)
      const labelY = centerY + labelRadius * Math.sin(labelAngle)

      ctx.fillStyle = color
      ctx.font = 'bold 14px sans-serif'
      ctx.fillText(label, labelX - 10, labelY)
    },
    reset() {
      this.incidentAngle = 45
      this.refractiveIndex1 = 1.0
      this.refractiveIndex2 = 1.5
      this.calculate()
      this.draw()
    }
  },
  watch: {
    incidentAngle() {
      this.calculate()
      this.draw()
    },
    refractiveIndex1() {
      this.calculate()
      this.draw()
    },
    refractiveIndex2() {
      this.calculate()
      this.draw()
    }
  }
}
</script>

<style scoped>
.refraction {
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

.value.warning {
  color: #f59e0b;
  font-weight: 700;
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
  background: #06b6d4;
  cursor: pointer;
}

.control-group input[type="range"]::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #06b6d4;
  cursor: pointer;
}

.medium-info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.medium {
  padding: 1rem;
  border-radius: 0.5rem;
  text-align: center;
}

.medium1 {
  background: #e0f2fe;
  border: 2px solid #0ea5e9;
}

.medium2 {
  background: #fef3c7;
  border: 2px solid #f59e0b;
}

.medium-label {
  font-size: 0.875rem;
  color: #374151;
  margin-bottom: 0.5rem;
}

.medium-value {
  font-size: 1.125rem;
  font-weight: 600;
  color: #1f2937;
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
