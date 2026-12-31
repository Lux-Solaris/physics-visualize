<template>
  <div class="lens-imaging">
    <header class="header">
      <div class="container">
        <router-link to="/optics" class="back">← 返回光学</router-link>
        <h1>透镜成像</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <div class="content">
          <div class="simulation">
            <canvas ref="canvas" width="600" height="400"></canvas>
            <div class="info">
              <div class="info-item">
                <span class="label">像距:</span>
                <span class="value">{{ imageDistance.toFixed(1) }} cm</span>
              </div>
              <div class="info-item">
                <span class="label">放大倍数:</span>
                <span class="value">{{ magnification.toFixed(2) }}x</span>
              </div>
              <div class="info-item">
                <span class="label">成像性质:</span>
                <span class="value">{{ imageNature }}</span>
              </div>
            </div>
          </div>

          <div class="controls">
            <h3>参数控制</h3>
            <div class="lens-type">
              <h4>透镜类型:</h4>
              <div class="lens-buttons">
                <button @click="setLensType('convex')" :class="{ active: lensType === 'convex' }">
                  凸透镜
                </button>
                <button @click="setLensType('concave')" :class="{ active: lensType === 'concave' }">
                  凹透镜
                </button>
              </div>
            </div>

            <div class="control-group">
              <label>
                物距 u (cm): {{ objectDistance }}
                <input type="range" v-model.number="objectDistance" min="1" max="30" step="0.5">
              </label>
            </div>
            <div class="control-group">
              <label>
                焦距 f (cm): {{ focalLength }}
                <input type="range" v-model.number="focalLength" min="2" max="15" step="0.5">
              </label>
            </div>
            <div class="control-group">
              <label>
                物高 h (cm): {{ objectHeight }}
                <input type="range" v-model.number="objectHeight" min="0.5" max="5" step="0.5">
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
            <p>透镜成像公式:</p>
            <p class="math">1/f = 1/u + 1/v</p>
          </div>
          <div class="formula">
            <p>放大倍数:</p>
            <p class="math">m = -v/u = h'/h</p>
          </div>
          <div class="rules">
            <h4>凸透镜成像规律:</h4>
            <ul>
              <li><strong>u > 2f:</strong> 倒立、缩小、实像</li>
              <li><strong>u = 2f:</strong> 倒立、等大、实像</li>
              <li><strong>f < u < 2f:</strong> 倒立、放大、实像</li>
              <li><strong>u = f:</strong> 不成像（光线平行）</li>
              <li><strong>u < f:</strong> 正立、放大、虚像</li>
            </ul>
          </div>
          <div class="rules">
            <h4>凹透镜成像规律:</h4>
            <ul>
              <li><strong>任意物距:</strong> 正立、缩小、虚像</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'LensImaging',
  data() {
    return {
      lensType: 'convex',
      objectDistance: 16,
      focalLength: 8,
      objectHeight: 2,
      imageDistance: 0,
      magnification: 0,
      imageNature: ''
    }
  },
  mounted() {
    this.calculate()
    this.draw()
  },
  methods: {
    setLensType(type) {
      this.lensType = type
      this.calculate()
      this.draw()
    },
    calculate() {
      const u = this.objectDistance
      const f = this.lensType === 'convex' ? this.focalLength : -this.focalLength

      if (u === f) {
        this.imageDistance = Infinity
        this.magnification = Infinity
        this.imageNature = '不成像'
      } else {
        this.imageDistance = 1 / (1 / f - 1 / u)
        this.magnification = -this.imageDistance / u

        if (this.lensType === 'convex') {
          if (u > 2 * f) {
            this.imageNature = '倒立、缩小、实像'
          } else if (u === 2 * f) {
            this.imageNature = '倒立、等大、实像'
          } else if (u > f) {
            this.imageNature = '倒立、放大、实像'
          } else {
            this.imageNature = '正立、放大、虚像'
          }
        } else {
          this.imageNature = '正立、缩小、虚像'
        }
      }
    },
    draw() {
      const canvas = this.$refs.canvas
      const ctx = canvas.getContext('2d')
      const width = canvas.width
      const height = canvas.height
      const centerX = width / 2
      const centerY = height / 2
      const scale = 15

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

      ctx.fillStyle = '#374151'
      ctx.font = '14px sans-serif'
      ctx.fillText('光轴', width - 50, centerY - 10)

      const f = this.focalLength * scale
      const u = this.objectDistance * scale
      const h = this.objectHeight * scale

      ctx.fillStyle = '#6b7280'
      ctx.font = '12px sans-serif'
      ctx.fillText('F', centerX - f - 5, centerY + 20)
      ctx.fillText('F\'', centerX + f - 5, centerY + 20)
      ctx.fillText('2F', centerX - 2 * f - 8, centerY + 20)
      ctx.fillText('2F\'', centerX + 2 * f - 8, centerY + 20)

      ctx.strokeStyle = '#94a3b8'
      ctx.lineWidth = 1
      ctx.setLineDash([3, 3])

      ctx.beginPath()
      ctx.arc(centerX - f, centerY, 3, 0, Math.PI * 2)
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(centerX + f, centerY, 3, 0, Math.PI * 2)
      ctx.stroke()

      ctx.setLineDash([])

      const objectX = centerX - u
      const objectTop = centerY - h
      const objectBottom = centerY + h

      ctx.strokeStyle = '#ef4444'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(objectX, centerY)
      ctx.lineTo(objectX, objectTop)
      ctx.stroke()

      ctx.fillStyle = '#ef4444'
      ctx.beginPath()
      ctx.arc(objectX, centerY, 6, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#ef4444'
      ctx.font = 'bold 14px sans-serif'
      ctx.fillText('物', objectX - 10, centerY - h - 10)

      if (this.lensType === 'convex') {
        this.drawConvexLens(ctx, centerX, centerY, 80)
      } else {
        this.drawConcaveLens(ctx, centerX, centerY, 80)
      }

      if (this.imageDistance !== Infinity) {
        const v = this.imageDistance * scale
        const imageX = centerX + v
        const imageHeight = h * Math.abs(this.magnification)

        if (this.magnification < 0) {
          // 实像：倒立（物体在光轴上方，像在光轴下方）
          const imageTop = centerY + imageHeight
          const imageBottom = centerY - imageHeight

          ctx.strokeStyle = '#3b82f6'
          ctx.lineWidth = 3
          ctx.beginPath()
          ctx.moveTo(imageX, centerY)
          ctx.lineTo(imageX, imageTop)
          ctx.stroke()

          ctx.fillStyle = '#3b82f6'
          ctx.beginPath()
          ctx.arc(imageX, centerY, 6, 0, Math.PI * 2)
          ctx.fill()

          ctx.fillStyle = '#3b82f6'
          ctx.font = 'bold 14px sans-serif'
          ctx.fillText('像', imageX - 10, imageTop + 20)

          this.drawRays(ctx, centerX, centerY, objectX, objectTop, imageX, imageTop, f, true)
        } else {
          // 虚像：正立（物体在光轴上方，像在光轴上方）
          const imageTop = centerY - imageHeight
          const imageBottom = centerY + imageHeight

          ctx.strokeStyle = '#8b5cf6'
          ctx.lineWidth = 3
          ctx.setLineDash([5, 5])
          ctx.beginPath()
          ctx.moveTo(imageX, centerY)
          ctx.lineTo(imageX, imageTop)
          ctx.stroke()
          ctx.setLineDash([])

          ctx.fillStyle = '#8b5cf6'
          ctx.beginPath()
          ctx.arc(imageX, centerY, 6, 0, Math.PI * 2)
          ctx.fill()

          ctx.fillStyle = '#8b5cf6'
          ctx.font = 'bold 14px sans-serif'
          ctx.fillText('虚像', imageX - 15, imageTop - 10)

          this.drawRays(ctx, centerX, centerY, objectX, objectTop, imageX, imageTop, f, false)
        }
      } else {
        this.drawParallelRays(ctx, centerX, centerY, objectX, objectTop, f)
      }
    },
    drawConvexLens(ctx, x, y, height) {
      // 绘制透镜所在位置的蓝色虚线（贯穿整个屏幕）
      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 1
      ctx.setLineDash([3, 3])
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, 400)
      ctx.stroke()
      ctx.setLineDash([])

      // 绘制凸透镜
      ctx.strokeStyle = '#3b82f6'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.ellipse(x, y, 8, height / 2, 0, 0, Math.PI * 2)
      ctx.stroke()

      ctx.fillStyle = 'rgba(59, 130, 246, 0.1)'
      ctx.fill()
    },
    drawConcaveLens(ctx, x, y, height) {
      // 绘制透镜所在位置的紫色虚线（贯穿整个屏幕）
      ctx.strokeStyle = '#8b5cf6'
      ctx.lineWidth = 1
      ctx.setLineDash([3, 3])
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, 400)
      ctx.stroke()
      ctx.setLineDash([])

      // 绘制凹透镜
      ctx.strokeStyle = '#8b5cf6'
      ctx.lineWidth = 3
      ctx.beginPath()
      // 左侧曲线
      ctx.moveTo(x - 8, y - height / 2)
      ctx.quadraticCurveTo(x, y, x - 8, y + height / 2)
      // 底部连接
      ctx.lineTo(x + 8, y + height / 2)
      // 右侧曲线
      ctx.quadraticCurveTo(x, y, x + 8, y - height / 2)
      // 顶部连接
      ctx.lineTo(x - 8, y - height / 2)
      ctx.stroke()

      ctx.fillStyle = 'rgba(139, 92, 246, 0.1)'
      ctx.fill()
    },
    drawRays(ctx, centerX, centerY, objectX, objectTop, imageX, imageTop, f, isReal) {
      ctx.lineWidth = 2
      
      // 像方焦点：凸透镜在右侧(centerX + f)，凹透镜在左侧(centerX - f)
      const imageSideFocusX = this.lensType === 'convex' ? centerX + f : centerX - f
      // 物方焦点：凸透镜在左侧(centerX - f)，凹透镜在右侧(centerX + f)
      const objectSideFocusX = this.lensType === 'convex' ? centerX - f : centerX + f

      if (isReal) {
        // ========== 实像：光线实际会聚到像点 ==========
        
        // 第一条光线（橙色）：平行于主光轴入射，折射后经过像方焦点
        ctx.strokeStyle = '#f59e0b'
        ctx.beginPath()
        ctx.moveTo(objectX, objectTop)
        ctx.lineTo(centerX, objectTop)  // 平行入射到透镜
        ctx.lineTo(imageX, imageTop)    // 折射后经过像方焦点到像点
        ctx.stroke()

        // 第二条光线（绿色）：经过光心，直线传播
        ctx.strokeStyle = '#10b981'
        ctx.beginPath()
        ctx.moveTo(objectX, objectTop)
        ctx.lineTo(centerX, centerY)    // 经过光心
        ctx.lineTo(imageX, imageTop)    // 到像点
        ctx.stroke()

        // 第三条光线（粉色）：经过物方焦点入射，折射后平行于主光轴
        // 计算光线经过物方焦点后到达透镜的入射点高度
        const slope = (centerY - objectTop) / (objectSideFocusX - objectX)
        const incidentY = objectTop + slope * (centerX - objectX)
        ctx.strokeStyle = '#ec4899'
        ctx.beginPath()
        ctx.moveTo(objectX, objectTop)
        ctx.lineTo(objectSideFocusX, centerY)  // 经过物方焦点
        ctx.lineTo(centerX, incidentY)         // 到透镜
        ctx.lineTo(imageX, incidentY)          // 折射后平行于主光轴到像点
        ctx.stroke()
        
      } else {
        // ========== 虚像：光线发散，反向延长线过像点 ==========
        
        // 第一条光线（橙色）：平行于主光轴入射，折射后发散
        // 折射光线的反向延长线经过像方焦点
        // 入射光线（实线）
        ctx.strokeStyle = '#f59e0b'
        ctx.beginPath()
        ctx.moveTo(objectX, objectTop)
        ctx.lineTo(centerX, objectTop)  // 平行入射到透镜
        ctx.stroke()
        
        if (this.lensType === 'convex') {
          // 凸透镜：折射光线向右发散，反向延长线到虚像点
          // 实际折射光线（发散，从透镜出发指向像方焦点方向延伸）
          ctx.beginPath()
          ctx.moveTo(centerX, objectTop)
          ctx.lineTo(imageSideFocusX, centerY)  // 指向像方焦点
          // 继续延伸折射光线
          const refractedSlope = (centerY - objectTop) / (imageSideFocusX - centerX)
          const extendedX = centerX + 150
          const extendedY = objectTop + refractedSlope * (extendedX - centerX)
          ctx.lineTo(extendedX, extendedY)
          ctx.stroke()
          // 反向延长线（虚线）到虚像点
          ctx.setLineDash([5, 5])
          ctx.strokeStyle = '#f59e0b'
          ctx.globalAlpha = 0.5
          ctx.beginPath()
          ctx.moveTo(centerX, objectTop)
          ctx.lineTo(imageX, imageTop)          // 反向延长到虚像点
          ctx.stroke()
          ctx.globalAlpha = 1.0
          ctx.setLineDash([])
        } else {
          // 凹透镜：折射光线向左发散
          // 绘制从透镜中心到像方焦点的虚线（辅助线）
          ctx.setLineDash([5, 5])
          ctx.globalAlpha = 0.5
          ctx.beginPath()
          ctx.moveTo(centerX, objectTop)
          ctx.lineTo(imageSideFocusX, centerY)
          ctx.stroke()
          // 绘制实际折射光线（实线，向右延伸）
          const refractedSlope = (centerY - objectTop) / (imageSideFocusX - centerX)
          const extendedX = centerX + 150
          const extendedY = objectTop + refractedSlope * (extendedX - centerX)
          ctx.setLineDash([])
          ctx.globalAlpha = 1.0
          ctx.beginPath()
          ctx.moveTo(centerX, objectTop)
          ctx.lineTo(extendedX, extendedY)
          ctx.stroke()
        }

        // 第二条光线（绿色）：经过光心，直线传播
        // 经过光心的光线不发生折射，是一条直线
        // 虚像时，实际光线从物点经过光心向右发散，反向延长线过虚像点
        ctx.strokeStyle = '#10b981'
        ctx.beginPath()
        ctx.moveTo(objectX, objectTop)
        ctx.lineTo(centerX, centerY)    // 经过光心
        // 继续直线传播
        const lightSlope = (centerY - objectTop) / (centerX - objectX)
        const lightExtendedX = centerX + 150
        const lightExtendedY = centerY + lightSlope * 150
        ctx.lineTo(lightExtendedX, lightExtendedY)
        ctx.stroke()
        // 反向延长线（虚线）从光心向左到虚像点
        ctx.setLineDash([5, 5])
        ctx.strokeStyle = '#10b981'
        ctx.globalAlpha = 0.5
        ctx.beginPath()
        ctx.moveTo(centerX, centerY)
        ctx.lineTo(imageX, imageTop)    // 反向延长到虚像点
        ctx.stroke()
        ctx.globalAlpha = 1.0
        ctx.setLineDash([])

        // 第三条光线（粉色）：指向物方焦点入射，折射后平行于主光轴
        // 计算入射点：从物点指向物方焦点的直线与透镜的交点
        const slope = (centerY - objectTop) / (objectSideFocusX - objectX)
        const incidentY = objectTop + slope * (centerX - objectX)
        // 入射光线（实线）
        ctx.strokeStyle = '#ec4899'
        ctx.beginPath()
        ctx.moveTo(objectX, objectTop)
        ctx.lineTo(centerX, incidentY)  // 指向物方焦点方向入射到透镜
        ctx.stroke()
        // 实际折射光线（平行于主光轴，向右发散）
        ctx.beginPath()
        ctx.moveTo(centerX, incidentY)
        ctx.lineTo(centerX + 150, incidentY)
        ctx.stroke()
        // 反向延长线（虚线）到虚像点
        ctx.setLineDash([5, 5])
        ctx.strokeStyle = '#ec4899'
        ctx.globalAlpha = 0.5
        ctx.beginPath()
        ctx.moveTo(centerX, incidentY)
        ctx.lineTo(imageX, imageTop)    // 反向延长到虚像点
        ctx.stroke()
        ctx.globalAlpha = 1.0
        ctx.setLineDash([])
      }
    },
    drawParallelRays(ctx, centerX, centerY, objectX, objectTop, f) {
      ctx.lineWidth = 2

      ctx.strokeStyle = '#f59e0b'
      ctx.beginPath()
      ctx.moveTo(objectX, objectTop)
      ctx.lineTo(centerX, objectTop)
      ctx.lineTo(centerX + 300, objectTop)
      ctx.stroke()

      ctx.strokeStyle = '#10b981'
      ctx.beginPath()
      ctx.moveTo(objectX, objectTop)
      ctx.lineTo(centerX, centerY)
      ctx.lineTo(centerX + 300, centerY - objectTop + centerY)
      ctx.stroke()

      ctx.strokeStyle = '#ec4899'
      ctx.beginPath()
      ctx.moveTo(objectX, objectTop)
      ctx.lineTo(centerX + f, centerY)
      ctx.lineTo(centerX + 300, objectTop)
      ctx.stroke()
    },
    reset() {
      this.objectDistance = 16
      this.focalLength = 8
      this.objectHeight = 2
      this.calculate()
      this.draw()
    }
  },
  watch: {
    objectDistance() {
      this.calculate()
      this.draw()
    },
    focalLength() {
      this.calculate()
      this.draw()
    },
    objectHeight() {
      this.calculate()
      this.draw()
    }
  }
}
</script>

<style scoped>
.lens-imaging {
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

.lens-type {
  margin-bottom: 1.5rem;
}

.lens-type h4 {
  font-size: 0.875rem;
  color: #374151;
  margin-bottom: 0.75rem;
}

.lens-buttons {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
}

.lens-buttons button {
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  font-weight: 500;
  background: #e5e7eb;
  color: #374151;
  transition: all 0.2s;
}

.lens-buttons button:hover {
  background: #d1d5db;
}

.lens-buttons button.active {
  background: #eab308;
  color: white;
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
  background: #eab308;
  cursor: pointer;
}

.control-group input[type="range"]::-moz-range-thumb {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #eab308;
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

.rules {
  margin-bottom: 2rem;
}

.rules h4 {
  font-size: 1.125rem;
  color: #1f2937;
  margin-bottom: 1rem;
}

.rules ul {
  padding-left: 1.5rem;
}

.rules li {
  color: #374151;
  font-size: 0.875rem;
  margin-bottom: 0.75rem;
  line-height: 1.5;
}

.rules strong {
  color: #1f2937;
}

@media (max-width: 1024px) {
  .content {
    grid-template-columns: 1fr;
  }
}
</style>
