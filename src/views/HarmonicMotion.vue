<template>
  <div class="harmonic-motion">
    <header class="header">
      <div class="container">
        <router-link to="/mechanics" class="back">← 返回力学</router-link>
        <h1>简谐振动</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="content">
          <div class="simulation">
            <canvas ref="canvas" width="600" height="400"></canvas>
            <div class="info">
              <div class="info-item">
                <span class="label">位置:</span>
                <span class="value">{{ position.toFixed(3) }} m</span>
              </div>
              <div class="info-item">
                <span class="label">速度:</span>
                <span class="value">{{ velocity.toFixed(3) }} m/s</span>
              </div>
              <div class="info-item">
                <span class="label">能量:</span>
                <span class="value">{{ energy.toFixed(3) }} J</span>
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
                弹簧常数 (N/m): {{ springConstant }}
                <input type="range" v-model.number="springConstant" min="1" max="50" step="1">
              </label>
            </div>
            <div class="control-group">
              <label>
                振幅 (m): {{ amplitude }}
                <input type="range" v-model.number="amplitude" min="0.1" max="2" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                阻尼: {{ damping }}
                <input type="range" v-model.number="damping" min="0" max="2" step="0.1">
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
            <p>简谐振动方程:</p>
            <p class="math">x(t) = A · e^(-γt/2m) · cos(ωt)</p>
          </div>
          <div class="formula">
            <p>角频率:</p>
            <p class="math">ω = √(k/m)</p>
          </div>
          <div class="formula">
            <p>总能量:</p>
            <p class="math">E = (1/2)kx² + (1/2)mv²</p>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'HarmonicMotion',
  data() {
    return {
      mass: 1,
      springConstant: 10,
      amplitude: 1,
      damping: 0.1,
      time: 0,
      position: 0,
      velocity: 0,
      energy: 0,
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
      const omega = Math.sqrt(this.springConstant / this.mass)
      const dampedOmega = Math.sqrt(omega * omega - this.damping * this.damping / (4 * this.mass * this.mass))
      const decay = Math.exp(-this.damping * t / (2 * this.mass))
      
      this.position = this.amplitude * decay * Math.cos(dampedOmega * t)
      this.velocity = -this.amplitude * decay * dampedOmega * Math.sin(dampedOmega * t)
      this.energy = 0.5 * this.springConstant * this.position * this.position + 
                   0.5 * this.mass * this.velocity * this.velocity
    },
    draw() {
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      const centerX = width / 2
      const centerY = height / 2
      const scale = 100

      ctx.clearRect(0, 0, width, height)

      ctx.strokeStyle = '#e5e7eb'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, centerY)
      ctx.lineTo(width, centerY)
      ctx.stroke()

      ctx.fillStyle = '#3b82f6'
      ctx.beginPath()
      const ballX = centerX + this.position * scale
      ctx.arc(ballX, centerY, 20, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, centerY)
      ctx.lineTo(ballX - 20, centerY)
      ctx.stroke()

      ctx.fillStyle = '#1f2937'
      ctx.font = '14px sans-serif'
      ctx.fillText('平衡位置', centerX - 30, centerY + 40)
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
.harmonic-motion {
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

@media (max-width: 1024px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
