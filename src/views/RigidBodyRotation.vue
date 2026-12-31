<template>
  <div class="rigid-body-rotation">
    <header class="header">
      <div class="container">
        <router-link to="/mechanics" class="back">← 返回力学</router-link>
        <h1>刚体转动</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="content">
          <div class="simulation">
            <canvas ref="canvas" width="600" height="400"></canvas>
            <div class="info">
              <div class="info-item">
                <span class="label">角位移:</span>
                <span class="value">{{ angle.toFixed(2) }} rad</span>
              </div>
              <div class="info-item">
                <span class="label">角速度:</span>
                <span class="value">{{ angularVelocity.toFixed(3) }} rad/s</span>
              </div>
              <div class="info-item">
                <span class="label">角动量:</span>
                <span class="value">{{ angularMomentum.toFixed(3) }} kg·m²/s</span>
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
                质量 (kg): {{ mass }}
                <input type="range" v-model.number="mass" min="0.1" max="5" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                半径 (m): {{ radius }}
                <input type="range" v-model.number="radius" min="0.1" max="2" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                初始角速度 (rad/s): {{ initialAngularVelocity }}
                <input type="range" v-model.number="initialAngularVelocity" min="-10" max="10" step="0.5">
              </label>
            </div>
            <div class="control-group">
              <label>
                阻尼系数: {{ damping }}
                <input type="range" v-model.number="damping" min="0" max="1" step="0.05">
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
            <p>转动惯量 (圆盘):</p>
            <p class="math">I = (1/2)mr²</p>
          </div>
          <div class="formula">
            <p>角动量:</p>
            <p class="math">L = Iω</p>
          </div>
          <div class="formula">
            <p>转动动能:</p>
            <p class="math">E = (1/2)Iω²</p>
          </div>
          <div class="formula">
            <p>力矩:</p>
            <p class="math">τ = Iα = dL/dt</p>
          </div>
          <div class="note">
            <p><strong>角动量守恒:</strong> 在无外力矩作用下，刚体的角动量保持不变</p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'RigidBodyRotation',
  data() {
    return {
      mass: 1,
      radius: 1,
      initialAngularVelocity: 2,
      damping: 0.1,
      time: 0,
      angle: 0,
      angularVelocity: 0,
      angularMomentum: 0,
      momentOfInertia: 0,
      isPlaying: false,
      animationId: null,
      lastTime: 0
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
    calculatePhysics(t) {
      this.momentOfInertia = 0.5 * this.mass * this.radius * this.radius
      
      if (this.damping > 0) {
        const decay = Math.exp(-this.damping * t)
        this.angularVelocity = this.initialAngularVelocity * decay
        this.angle = (this.initialAngularVelocity / this.damping) * (1 - decay)
      } else {
        this.angularVelocity = this.initialAngularVelocity
        this.angle = this.initialAngularVelocity * t
      }
      
      this.angularMomentum = this.momentOfInertia * this.angularVelocity
    },
    draw() {
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      const centerX = width / 2
      const centerY = height / 2
      const scale = 80

      ctx.clearRect(0, 0, width, height)

      ctx.strokeStyle = '#e5e7eb'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, centerY)
      ctx.lineTo(width, centerY)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(centerX, 0)
      ctx.lineTo(centerX, height)
      ctx.stroke()

      const diskRadius = this.radius * scale

      ctx.fillStyle = '#10b981'
      ctx.beginPath()
      ctx.arc(centerX, centerY, diskRadius, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = '#059669'
      ctx.lineWidth = 2
      ctx.stroke()

      ctx.save()
      ctx.translate(centerX, centerY)
      ctx.rotate(this.angle)

      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(diskRadius * 0.7, 0, 8, 0, Math.PI * 2)
      ctx.fill()

      ctx.beginPath()
      ctx.arc(-diskRadius * 0.5, diskRadius * 0.5, 6, 0, Math.PI * 2)
      ctx.fill()

      ctx.beginPath()
      ctx.arc(-diskRadius * 0.5, -diskRadius * 0.5, 6, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(diskRadius, 0)
      ctx.stroke()

      ctx.restore()

      ctx.fillStyle = '#1f2937'
      ctx.font = '14px sans-serif'
      ctx.fillText('转动中心', centerX - 30, centerY + diskRadius + 30)

      const arrowLength = 60
      const arrowColor = this.angularVelocity >= 0 ? '#ef4444' : '#3b82f6'
      const startAngle = this.angle
      const arrowArcLength = Math.abs(this.angularVelocity * 0.3)
      const arrowHeadSize = 5
      
      let endAngle, counterclockwise, arrowDirection, arcEndAngle
      
      if (this.angularVelocity >= 0) {
        endAngle = startAngle + arrowArcLength
        counterclockwise = false
        arrowDirection = endAngle + Math.PI / 2
        arcEndAngle = Math.max(startAngle, endAngle - arrowHeadSize / arrowLength)
      } else {
        endAngle = startAngle - arrowArcLength
        counterclockwise = true
        arrowDirection = endAngle - Math.PI / 2
        arcEndAngle = Math.min(startAngle, endAngle + arrowHeadSize / arrowLength)
      }

      ctx.strokeStyle = arrowColor
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(centerX, centerY, arrowLength, startAngle, arcEndAngle, counterclockwise)
      ctx.stroke()

      const arrowHeadX = centerX + Math.cos(endAngle) * arrowLength
      const arrowHeadY = centerY + Math.sin(endAngle) * arrowLength

      ctx.fillStyle = arrowColor
      ctx.beginPath()
      ctx.moveTo(arrowHeadX, arrowHeadY)
      ctx.lineTo(
        arrowHeadX - 10 * Math.cos(arrowDirection - Math.PI / 6),
        arrowHeadY - 10 * Math.sin(arrowDirection - Math.PI / 6)
      )
      ctx.lineTo(
        arrowHeadX - 10 * Math.cos(arrowDirection + Math.PI / 6),
        arrowHeadY - 10 * Math.sin(arrowDirection + Math.PI / 6)
      )
      ctx.closePath()
      ctx.fill()
    },
    animate(currentTime) {
      if (!this.lastTime) this.lastTime = currentTime
      const deltaTime = (currentTime - this.lastTime) / 1000
      this.lastTime = currentTime

      this.time += deltaTime
      this.calculatePhysics(this.time)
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
      this.calculatePhysics(0)
      this.draw()
    }
  }
}
</script>

<style scoped>
.rigid-body-rotation {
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
  background: #10b981;
  cursor: pointer;
}

.control-group input[type="range"]::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #10b981;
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
  background: #10b981;
  color: white;
}

button:first-child:hover {
  background: #059669;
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

.note {
  margin-top: 1.5rem;
  padding: 1rem;
  background: #dbeafe;
  border-radius: 0.5rem;
  border-left: 4px solid #3b82f6;
}

.note p {
  color: #1e40af;
  font-size: 0.875rem;
  line-height: 1.5;
}

@media (max-width: 1024px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
