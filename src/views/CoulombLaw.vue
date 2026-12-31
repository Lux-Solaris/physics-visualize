<template>
  <div class="coulomb-law">
    <header class="header">
      <div class="container">
        <router-link to="/electricity" class="back">← 返回电学</router-link>
        <h1>库仑定律</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="content">
          <div class="simulation">
            <canvas ref="canvas" width="600" height="400"></canvas>
            <div class="info">
              <div class="info-item">
                <span class="label">库仑力:</span>
                <span class="value">{{ coulombForce.toExponential(2) }} N</span>
              </div>
              <div class="info-item">
                <span class="label">电场强度:</span>
                <span class="value">{{ electricField.toExponential(2) }} N/C</span>
              </div>
              <div class="info-item">
                <span class="label">电势:</span>
                <span class="value">{{ electricPotential.toFixed(2) }} V</span>
              </div>
            </div>
          </div>

          <div class="controls">
            <h3>参数控制</h3>
            <div class="control-group">
              <label>
                电荷1 q₁ (μC): {{ charge1 }}
                <input type="range" v-model.number="charge1" min="-10" max="10" step="0.5">
              </label>
            </div>
            <div class="control-group">
              <label>
                电荷2 q₂ (μC): {{ charge2 }}
                <input type="range" v-model.number="charge2" min="-10" max="10" step="0.5">
              </label>
            </div>
            <div class="control-group">
              <label>
                距离 r (m): {{ distance }}
                <input type="range" v-model.number="distance" min="0.1" max="5" step="0.1">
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
            <p>库仑定律:</p>
            <p class="math">F = k · |q₁ · q₂| / r²</p>
          </div>
          <div class="formula">
            <p>库仑常数:</p>
            <p class="math">k = 8.99 × 10⁹ N·m²/C²</p>
          </div>
          <div class="formula">
            <p>电场强度:</p>
            <p class="math">E = F / q₂ = k · q₁ / r²</p>
          </div>
          <div class="formula">
            <p>电势:</p>
            <p class="math">V = k · q₁ / r</p>
          </div>
          <div class="explanation">
            <h4>现象说明:</h4>
            <ul>
              <li><strong>同性相斥:</strong> 同种电荷相互排斥</li>
              <li><strong>异性相吸:</strong> 异种电荷相互吸引</li>
              <li><strong>距离平方反比:</strong> 力与距离的平方成反比</li>
              <li><strong>电荷乘积:</strong> 力与两电荷量的乘积成正比</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'CoulombLaw',
  data() {
    return {
      charge1: 5,
      charge2: -5,
      distance: 2,
      coulombForce: 0,
      electricField: 0,
      electricPotential: 0
    }
  },
  mounted() {
    this.calculate()
    this.draw()
  },
  methods: {
    calculate() {
      const k = 8.99e9
      const q1 = this.charge1 * 1e-6
      const q2 = this.charge2 * 1e-6
      const r = this.distance

      this.coulombForce = k * Math.abs(q1 * q2) / (r * r)
      this.electricField = k * q1 / (r * r)
      this.electricPotential = k * q1 / r
    },
    calculateElectricField(x, y, charge1X, charge2X, centerY, scale) {
      const k = 8.99e9
      const q1 = this.charge1 * 1e-6
      const q2 = this.charge2 * 1e-6
      
      const x1 = charge1X
      const y1 = centerY
      const x2 = charge2X
      const y2 = centerY
      
      const dx1 = (x - x1) / scale
      const dy1 = (y - y1) / scale
      const r1Sq = dx1 * dx1 + dy1 * dy1
      const r1 = Math.sqrt(r1Sq)
      
      const dx2 = (x - x2) / scale
      const dy2 = (y - y2) / scale
      const r2Sq = dx2 * dx2 + dy2 * dy2
      const r2 = Math.sqrt(r2Sq)
      
      let Ex = 0
      let Ey = 0
      
      if (r1 > 0.01) {
        const E1 = k * q1 / r1Sq
        Ex += E1 * (dx1 / r1)
        Ey += E1 * (dy1 / r1)
      }
      
      if (r2 > 0.01) {
        const E2 = k * q2 / r2Sq
        Ex += E2 * (dx2 / r2)
        Ey += E2 * (dy2 / r2)
      }
      
      return { Ex, Ey }
    },
    draw() {
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      const centerX = width / 2
      const centerY = height / 2
      
      // 动态计算 scale，确保电荷在距离最大时也不会移出画布
      // 留出边距 60px，最大距离时两电荷距离画布边缘至少 60px
      const margin = 60
      const availableWidth = width - 2 * margin
      const maxScale = availableWidth / (2 * this.distance)
      const scale = Math.min(80, maxScale)

      ctx.clearRect(0, 0, width, height)

      ctx.strokeStyle = '#e5e7eb'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, centerY)
      ctx.lineTo(width, centerY)
      ctx.stroke()

      const charge1X = centerX - this.distance * scale
      const charge2X = centerX + this.distance * scale

      this.drawElectricFieldLines(ctx, charge1X, charge2X, centerY, scale, width, height)

      const charge1Color = this.charge1 > 0 ? '#ef4444' : '#3b82f6'
      const charge2Color = this.charge2 > 0 ? '#ef4444' : '#3b82f6'

      // 电荷圆球大小随 scale 动态调整，保持视觉比例
      const baseRadius = Math.max(10, Math.min(15, scale / 5))
      const fontSize = Math.max(14, Math.min(20, scale / 4))
      const labelOffset = baseRadius + 15

      ctx.fillStyle = charge1Color
      ctx.beginPath()
      ctx.arc(charge1X, centerY, baseRadius, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#ffffff'
      ctx.font = `bold ${fontSize}px sans-serif`
      const signOffset = fontSize * 0.3
      ctx.fillText(this.charge1 > 0 ? '+' : '-', charge1X - signOffset, centerY + signOffset)

      ctx.fillStyle = charge2Color
      ctx.beginPath()
      ctx.arc(charge2X, centerY, baseRadius, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#ffffff'
      ctx.font = `bold ${fontSize}px sans-serif`
      ctx.fillText(this.charge2 > 0 ? '+' : '-', charge2X - signOffset, centerY + signOffset)

      ctx.fillStyle = '#374151'
      ctx.font = '14px sans-serif'
      ctx.fillText('q₁', charge1X - labelOffset, centerY + labelOffset)
      ctx.fillText('q₂', charge2X - labelOffset, centerY + labelOffset)

      const minArrowLength = 10
      const maxArrowLength = 100
      const minForce = 1e-5
      const maxForce = 1
      
      const clampedForce = Math.max(minForce, Math.min(this.coulombForce, maxForce))
      const normalizedForce = (Math.log10(clampedForce) - Math.log10(minForce)) / (Math.log10(maxForce) - Math.log10(minForce))
      const arrowLengthScaled = minArrowLength + normalizedForce * (maxArrowLength - minArrowLength)

      const arrowHeadLength = 10

      if (this.charge1 * this.charge2 < 0) {
        ctx.strokeStyle = '#10b981'
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.moveTo(charge1X + 20, centerY)
        ctx.lineTo(charge1X + 20 + arrowLengthScaled - arrowHeadLength, centerY)
        ctx.stroke()

        this.drawArrowHead(ctx, charge1X + 20 + arrowLengthScaled, centerY, 0, '#10b981')

        ctx.strokeStyle = '#10b981'
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.moveTo(charge2X - 20, centerY)
        ctx.lineTo(charge2X - 20 - arrowLengthScaled + arrowHeadLength, centerY)
        ctx.stroke()

        this.drawArrowHead(ctx, charge2X - 20 - arrowLengthScaled, centerY, Math.PI, '#10b981')
      } else {
        ctx.strokeStyle = '#f59e0b'
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.moveTo(charge1X - 20, centerY)
        ctx.lineTo(charge1X - 20 - arrowLengthScaled + arrowHeadLength, centerY)
        ctx.stroke()

        this.drawArrowHead(ctx, charge1X - 20 - arrowLengthScaled, centerY, Math.PI, '#f59e0b')

        ctx.strokeStyle = '#f59e0b'
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.moveTo(charge2X + 20, centerY)
        ctx.lineTo(charge2X + 20 + arrowLengthScaled - arrowHeadLength, centerY)
        ctx.stroke()

        this.drawArrowHead(ctx, charge2X + 20 + arrowLengthScaled, centerY, 0, '#f59e0b')
      }

      ctx.fillStyle = '#374151'
      ctx.font = 'bold 14px sans-serif'
      ctx.fillText('F', centerX - 10, centerY - 50)

      this.drawLegend(ctx, width)
    },
    drawLegend(ctx, width) {
      const legendX = 20
      const legendY = 20
      const legendWidth = 180
      const legendHeight = 80

      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
      ctx.strokeStyle = '#e5e7eb'
      ctx.lineWidth = 1
      ctx.fillRect(legendX, legendY, legendWidth, legendHeight)
      ctx.strokeRect(legendX, legendY, legendWidth, legendHeight)

      ctx.fillStyle = '#374151'
      ctx.font = 'bold 12px sans-serif'
      ctx.fillText('图例', legendX + 10, legendY + 20)

      ctx.strokeStyle = '#6b7280'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(legendX + 10, legendY + 40)
      ctx.lineTo(legendX + 40, legendY + 40)
      ctx.stroke()

      this.drawFieldArrow(ctx, legendX + 25, legendY + 40, 0, '#6b7280')

      ctx.fillStyle = '#374151'
      ctx.font = '11px sans-serif'
      ctx.fillText('电场线', legendX + 50, legendY + 44)

      const forceColor = this.charge1 * this.charge2 < 0 ? '#10b981' : '#f59e0b'
      const legendArrowHeadLength = 10
      ctx.strokeStyle = forceColor
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(legendX + 10, legendY + 65)
      ctx.lineTo(legendX + 40 - legendArrowHeadLength, legendY + 65)
      ctx.stroke()

      this.drawArrowHead(ctx, legendX + 40, legendY + 65, 0, forceColor)

      ctx.fillStyle = '#374151'
      ctx.font = '11px sans-serif'
      ctx.fillText('库仑力 F', legendX + 50, legendY + 69)
    },
    drawArrowHead(ctx, x, y, angle, color) {
      const headLength = 15
      const headAngle = Math.PI / 6

      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(
        x - headLength * Math.cos(angle - headAngle),
        y - headLength * Math.sin(angle - headAngle)
      )
      ctx.lineTo(
        x - headLength * Math.cos(angle + headAngle),
        y - headLength * Math.sin(angle + headAngle)
      )
      ctx.closePath()
      ctx.fill()
    },
    drawElectricFieldLines(ctx, charge1X, charge2X, centerY, scale, width, height) {
      const numLinesPerCharge = 16
      const stepSize = 5
      const maxSteps = 1000
      
      // 起始半径随 scale 动态调整，确保电场线从合适的位置开始
      const startRadius = Math.max(15, scale / 4)
      
      const charges = []
      if (this.charge1 !== 0) {
        charges.push({ x: charge1X, y: centerY, q: this.charge1 })
      }
      if (this.charge2 !== 0) {
        charges.push({ x: charge2X, y: centerY, q: this.charge2 })
      }
      
      const positiveCharges = charges.filter(c => c.q > 0)
      const negativeCharges = charges.filter(c => c.q < 0)
      
      ctx.strokeStyle = '#6b7280'
      ctx.lineWidth = 1.5
      
      for (const charge of positiveCharges) {
        const numLines = Math.floor(numLinesPerCharge * Math.abs(charge.q) / 10)
        
        for (let i = 0; i < numLines; i++) {
          const angle = (2 * Math.PI * i) / numLines
          let x = charge.x + startRadius * Math.cos(angle)
          let y = charge.y + startRadius * Math.sin(angle)
          
          const pathPoints = [{ x, y }]
          
          for (let step = 0; step < maxSteps; step++) {
            const { Ex, Ey } = this.calculateElectricField(x, y, charge1X, charge2X, centerY, scale)
            const Emag = Math.sqrt(Ex * Ex + Ey * Ey)
            
            if (Emag < 1e-10) break
            
            const dx = (Ex / Emag) * stepSize
            const dy = (Ey / Emag) * stepSize
            
            x += dx
            y += dy
            
            pathPoints.push({ x, y })
            
            let hitCharge = false
            for (const negCharge of negativeCharges) {
              const distToCharge = Math.sqrt(
                Math.pow(x - negCharge.x, 2) + Math.pow(y - negCharge.y, 2)
              )
              if (distToCharge < startRadius) {
                hitCharge = true
                break
              }
            }
            
            // 只有在没有负电荷时，才在画布边界中断
            // 有负电荷时，继续追踪直到到达负电荷
            if (hitCharge) {
              break
            }
            if (negativeCharges.length === 0 && (x < -100 || x > width + 100 || y < -100 || y > height + 100)) {
              break
            }
          }
          
          ctx.beginPath()
          ctx.moveTo(pathPoints[0].x, pathPoints[0].y)
          for (let j = 1; j < pathPoints.length; j++) {
            ctx.lineTo(pathPoints[j].x, pathPoints[j].y)
          }
          ctx.stroke()
          
          const arrowIndex = Math.floor(pathPoints.length * 0.5)
          if (arrowIndex > 0 && arrowIndex < pathPoints.length - 1) {
            const p1 = pathPoints[arrowIndex]
            const p2 = pathPoints[arrowIndex + 1]
            const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x)
            this.drawFieldArrow(ctx, p1.x, p1.y, angle, '#6b7280')
          }
        }
      }
      
      if (positiveCharges.length === 0 && negativeCharges.length > 0) {
        for (const charge of negativeCharges) {
          const numLines = Math.floor(numLinesPerCharge * Math.abs(charge.q) / 10)
          
          for (let i = 0; i < numLines; i++) {
            const angle = (2 * Math.PI * i) / numLines
            let x = charge.x + startRadius * Math.cos(angle)
            let y = charge.y + startRadius * Math.sin(angle)
            
            const pathPoints = [{ x, y }]
            
            for (let step = 0; step < maxSteps; step++) {
              const { Ex, Ey } = this.calculateElectricField(x, y, charge1X, charge2X, centerY, scale)
              const Emag = Math.sqrt(Ex * Ex + Ey * Ey)
              
              if (Emag < 1e-10) break
              
              const dx = -(Ex / Emag) * stepSize
              const dy = -(Ey / Emag) * stepSize
              
              x += dx
              y += dy
              
              pathPoints.push({ x, y })
              
              if (x < 0 || x > width || y < 0 || y > height) {
                break
              }
            }
            
            ctx.beginPath()
            ctx.moveTo(pathPoints[0].x, pathPoints[0].y)
            for (let j = 1; j < pathPoints.length; j++) {
              ctx.lineTo(pathPoints[j].x, pathPoints[j].y)
            }
            ctx.stroke()
            
            const arrowIndex = Math.floor(pathPoints.length * 0.5)
            if (arrowIndex > 0 && arrowIndex < pathPoints.length - 1) {
              const p1 = pathPoints[arrowIndex]
              const p2 = pathPoints[arrowIndex + 1]
              const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x)
              this.drawFieldArrow(ctx, p1.x, p1.y, angle, '#6b7280')
            }
          }
        }
      }
    },
    drawFieldArrow(ctx, x, y, angle, color) {
      const headLength = 8
      const headAngle = Math.PI / 6

      ctx.fillStyle = color
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(
        x - headLength * Math.cos(angle - headAngle),
        y - headLength * Math.sin(angle - headAngle)
      )
      ctx.lineTo(
        x - headLength * Math.cos(angle + headAngle),
        y - headLength * Math.sin(angle + headAngle)
      )
      ctx.closePath()
      ctx.fill()
    },
    reset() {
      this.charge1 = 5
      this.charge2 = -5
      this.distance = 2
      this.calculate()
      this.draw()
    }
  },
  watch: {
    charge1() {
      this.calculate()
      this.draw()
    },
    charge2() {
      this.calculate()
      this.draw()
    },
    distance() {
      this.calculate()
      this.draw()
    }
  }
}
</script>

<style scoped>
.coulomb-law {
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
