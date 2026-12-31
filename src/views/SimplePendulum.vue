<template>
  <div class="simple-pendulum">
    <header class="header">
      <div class="container">
        <router-link to="/mechanics" class="back">← 返回力学</router-link>
        <h1>单摆运动</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="content">
          <div class="simulation">
            <canvas ref="canvas" width="600" height="400"></canvas>
            <div class="info">
              <div class="info-item">
                <span class="label">角度:</span>
                <span class="value">{{ (angle * 180 / Math.PI).toFixed(2) }}°</span>
              </div>
              <div class="info-item">
                <span class="label">角速度:</span>
                <span class="value">{{ angularVelocity.toFixed(3) }} rad/s</span>
              </div>
              <div class="info-item">
                <span class="label">周期:</span>
                <span class="value">{{ period.toFixed(3) }} s</span>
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
                摆长 (m): {{ length }}
                <input type="range" v-model.number="length" min="0.1" max="3" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                初始角度 (°): {{ initialAngleDeg.toFixed(1) }}
                <input type="range" v-model.number="initialAngleDeg" min="-60" max="60" step="1">
              </label>
            </div>
            <div class="control-group">
              <label>
                重力加速度 (m/s²): {{ gravity }}
                <input type="range" v-model.number="gravity" min="1" max="20" step="0.1">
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
            <p>单摆周期公式:</p>
            <p class="math">T = 2π√(L/g)</p>
          </div>
          <div class="formula">
            <p>角频率:</p>
            <p class="math">ω = √(g/L)</p>
          </div>
          <div class="formula">
            <p>运动方程 (小角度近似):</p>
            <p class="math">θ(t) = θ₀ · cos(ωt)</p>
          </div>
          <div class="note">
            <p><strong>注意:</strong> 小角度近似条件为 θ₀ < 10°，此时 sinθ ≈ θ</p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'SimplePendulum',
  data() {
    return {
      length: 1,
      initialAngle: Math.PI / 6,
      initialAngleDeg: 30,
      gravity: 9.8,
      time: 0,
      angle: 0,
      angularVelocity: 0,
      period: 0,
      isPlaying: false,
      animationId: null,
      lastTime: 0
    }
  },
  watch: {
    initialAngleDeg(newVal) {
      this.initialAngle = newVal * Math.PI / 180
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
      const omega = Math.sqrt(this.gravity / this.length)
      this.period = 2 * Math.PI / omega
      this.angle = this.initialAngle * Math.cos(omega * t)
      this.angularVelocity = -this.initialAngle * omega * Math.sin(omega * t)
    },
    draw() {
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      const pivotX = width / 2
      const pivotY = 50
      const scale = 120

      ctx.clearRect(0, 0, width, height)

      ctx.strokeStyle = '#e5e7eb'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, pivotY)
      ctx.lineTo(width, pivotY)
      ctx.stroke()

      const bobX = pivotX + this.length * scale * Math.sin(this.angle)
      const bobY = pivotY + this.length * scale * Math.cos(this.angle)

      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(pivotX, pivotY)
      ctx.lineTo(bobX, bobY)
      ctx.stroke()

      ctx.fillStyle = '#3b82f6'
      ctx.beginPath()
      ctx.arc(pivotX, pivotY, 8, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#8b5cf6'
      ctx.beginPath()
      ctx.arc(bobX, bobY, 20, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#1f2937'
      ctx.font = '14px sans-serif'
      ctx.fillText('悬挂点', pivotX - 20, pivotY - 15)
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
.simple-pendulum {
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

button:first-child {
  background: #8b5cf6;
  color: white;
}

button:first-child:hover {
  background: #7c3aed;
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
  background: #fef3c7;
  border-radius: 0.5rem;
  border-left: 4px solid #f59e0b;
}

.note p {
  color: #92400e;
  font-size: 0.875rem;
  line-height: 1.5;
}

@media (max-width: 1024px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
