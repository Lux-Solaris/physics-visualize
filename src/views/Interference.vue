<template>
  <div class="interference">
    <header class="header">
      <div class="container">
        <router-link to="/optics" class="back">← 返回光学</router-link>
        <h1>光的干涉</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="content">
          <div class="simulation">
            <canvas ref="canvas" width="600" height="400"></canvas>
            <div class="info">
              <div class="info-item">
                <span class="label">条纹间距:</span>
                <span class="value">{{ fringeSpacing.toFixed(2) }} mm</span>
              </div>
              <div class="info-item">
                <span class="label">中央亮纹:</span>
                <span class="value">第0级</span>
              </div>
              <div class="info-item">
                <span class="label">亮纹级数:</span>
                <span class="value">{{ maxOrder }} 级</span>
              </div>
            </div>
          </div>

          <div class="controls">
            <h3>参数控制</h3>
            <div class="control-group">
              <label>
                波长 λ (nm): {{ wavelength }}
                <input type="range" v-model.number="wavelength" min="400" max="700" step="10">
              </label>
            </div>
            <div class="control-group">
              <label>
                缝间距 d (μm): {{ slitSpacing }}
                <input type="range" v-model.number="slitSpacing" min="10" max="100" step="1">
              </label>
            </div>
            <div class="control-group">
              <label>
                屏幕距离 L (m): {{ screenDistance }}
                <input type="range" v-model.number="screenDistance" min="0.5" max="5" step="0.1">
              </label>
            </div>
            <div class="control-group">
              <label>
                显示缩放: {{ zoom.toFixed(1) }}x
                <input type="range" v-model.number="zoom" min="0.5" max="3" step="0.1">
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
            <p>双缝干涉亮纹条件:</p>
            <p class="math">d · sin(θ) = m · λ</p>
          </div>
          <div class="formula">
            <p>条纹间距:</p>
            <p class="math">Δy = λL/d</p>
          </div>
          <div class="explanation">
            <h4>现象说明:</h4>
            <ul>
              <li><strong>中央亮纹:</strong> 两缝光程差为0，形成最亮的中央亮纹（m=0）</li>
              <li><strong>亮纹条件:</strong> 光程差为波长的整数倍时形成亮纹</li>
              <li><strong>暗纹条件:</strong> 光程差为半波长的奇数倍时形成暗纹</li>
              <li><strong>条纹间距:</strong> 与波长成正比，与缝间距成反比</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'Interference',
  data() {
    return {
      wavelength: 550,
      slitSpacing: 50,
      screenDistance: 4,
      fringeSpacing: 0,
      maxOrder: 0,
      zoom: 1
    }
  },
  mounted() {
    this.calculate()
    this.draw()
  },
  methods: {
    calculate() {
      const lambda = this.wavelength * 1e-9
      const d = this.slitSpacing * 1e-6
      const L = this.screenDistance

      this.fringeSpacing = (lambda * L / d) * 1000
      this.maxOrder = Math.floor(d / lambda)
    },
    draw() {
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      const centerX = width / 2
      const centerY = height / 2

      ctx.clearRect(0, 0, width, height)

      const lambda = this.wavelength * 1e-9
      const d = this.slitSpacing * 1e-6
      const L = this.screenDistance

      const imageData = ctx.createImageData(width, height)
      const data = imageData.data

      const scale = 150 * this.zoom

      for (let y = 0; y < height; y++) {
        const dy = (y - centerY) / scale
        const theta = Math.atan(dy / L)

        const pathDiff = d * Math.sin(theta)
        const phase = (2 * Math.PI * pathDiff) / lambda
        const intensity = Math.pow(Math.cos(phase / 2), 2)

        const rgb = this.wavelengthToRGB(this.wavelength)
        for (let x = 0; x < width; x++) {
          const index = (y * width + x) * 4
          data[index] = Math.min(255, rgb.r * intensity + 10)
          data[index + 1] = Math.min(255, rgb.g * intensity + 10)
          data[index + 2] = Math.min(255, rgb.b * intensity + 10)
          data[index + 3] = 255
        }
      }

      ctx.putImageData(imageData, 0, 0)

      ctx.strokeStyle = '#374151'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, centerY)
      ctx.lineTo(width, centerY)
      ctx.stroke()

      ctx.fillStyle = '#374151'
      ctx.font = '14px sans-serif'
      ctx.fillText('屏幕', width - 40, centerY - 10)

      this.drawIntensityGraph(ctx, width, height)
    },
    drawIntensityGraph(ctx, width, height) {
      const graphHeight = 80
      const graphY = height - graphHeight - 10

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.fillRect(10, graphY, width - 20, graphHeight)

      ctx.strokeStyle = '#374151'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(10, graphY)
      ctx.lineTo(width - 10, graphY)
      ctx.stroke()

      const lambda = this.wavelength * 1e-9
      const d = this.slitSpacing * 1e-6
      const L = this.screenDistance
      const scale = 150 * this.zoom

      ctx.strokeStyle = '#ec4899'
      ctx.lineWidth = 2
      ctx.beginPath()

      for (let x = 10; x < width - 10; x++) {
        const dy = (x - width / 2) / scale
        const theta = Math.atan(dy / L)
        const pathDiff = d * Math.sin(theta)
        const phase = (2 * Math.PI * pathDiff) / lambda
        const intensity = Math.pow(Math.cos(phase / 2), 2)

        const y = graphY + graphHeight * (1 - intensity)
        if (x === 10) {
          ctx.moveTo(x, y)
        } else {
          ctx.lineTo(x, y)
        }
      }
      ctx.stroke()

      ctx.fillStyle = '#374151'
      ctx.font = '12px sans-serif'
      ctx.fillText('强度分布', 15, graphY - 10)
    },
    wavelengthToRGB(wavelength) {
      let r, g, b

      if (wavelength >= 380 && wavelength < 440) {
        r = -(wavelength - 440) / (440 - 380)
        g = 0
        b = 1
      } else if (wavelength >= 440 && wavelength < 490) {
        r = 0
        g = (wavelength - 440) / (490 - 440)
        b = 1
      } else if (wavelength >= 490 && wavelength < 510) {
        r = 0
        g = 1
        b = -(wavelength - 510) / (510 - 490)
      } else if (wavelength >= 510 && wavelength < 580) {
        r = (wavelength - 510) / (580 - 510)
        g = 1
        b = 0
      } else if (wavelength >= 580 && wavelength < 645) {
        r = 1
        g = -(wavelength - 645) / (645 - 580)
        b = 0
      } else if (wavelength >= 645 && wavelength <= 750) {
        r = 1
        g = 0
        b = 0
      } else {
        r = 0
        g = 0
        b = 0
      }

      return {
        r: Math.round(r * 255),
        g: Math.round(g * 255),
        b: Math.round(b * 255)
      }
    },
    reset() {
      this.wavelength = 550
      this.slitSpacing = 50
      this.screenDistance = 4
      this.zoom = 1
      this.calculate()
      this.draw()
    }
  },
  watch: {
    wavelength() {
      this.calculate()
      this.draw()
    },
    slitSpacing() {
      this.calculate()
      this.draw()
    },
    screenDistance() {
      this.calculate()
      this.draw()
    },
    zoom() {
      this.draw()
    }
  }
}
</script>

<style scoped>
.interference {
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
  background: #ec4899;
  cursor: pointer;
}

.control-group input[type="range"]::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #ec4899;
  cursor: pointer;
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
