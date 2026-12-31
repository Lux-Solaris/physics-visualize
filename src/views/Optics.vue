<template>
  <div class="optics">
    <header class="header">
      <div class="container">
        <router-link to="/" class="back">← 返回首页</router-link>
        <h1>光学模拟</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <h2>光学模型库</h2>
        <div class="grid">
          <router-link to="/optics/refraction" class="card">
            <div class="card-header cyan"></div>
            <div class="card-body">
              <h4>光的折射</h4>
              <p>斯涅尔定律、折射率、全反射</p>
              <span class="status completed">已完成</span>
            </div>
          </router-link>

          <router-link to="/optics/lens-imaging" class="card">
            <div class="card-header yellow"></div>
            <div class="card-body">
              <h4>透镜成像</h4>
              <p>凸透镜、凹透镜、成像规律</p>
              <span class="status completed">已完成</span>
            </div>
          </router-link>

          <router-link to="/optics/interference" class="card">
            <div class="card-header pink"></div>
            <div class="card-body">
              <h4>光的干涉</h4>
              <p>双缝干涉、薄膜干涉、相干光</p>
              <span class="status completed">已完成</span>
            </div>
          </router-link>

          <router-link to="/optics/diffraction" class="card">
            <div class="card-header teal"></div>
            <div class="card-body">
              <h4>光的衍射</h4>
              <p>单缝衍射、圆孔衍射、光栅衍射</p>
              <span class="status completed">已完成</span>
            </div>
          </router-link>
        </div>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'Optics'
}
</script>

<style scoped>
.optics {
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
  max-width: 1200px;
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
  padding: 3rem 1rem;
}

.main h2 {
  font-size: 2rem;
  color: #1f2937;
  margin-bottom: 2rem;
  text-align: center;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
}

.card {
  background: white;
  border-radius: 0.75rem;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  overflow: hidden;
  transition: transform 0.3s, box-shadow 0.3s;
  cursor: pointer;
}

.card:hover:not(.disabled) {
  transform: translateY(-4px);
  box-shadow: 0 8px 12px rgba(0,0,0,0.15);
}

.card.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.card-header {
  height: 0.5rem;
}

.card-header.cyan {
  background: linear-gradient(to right, #06b6d4, #0891b2);
}

.card-header.yellow {
  background: linear-gradient(to right, #eab308, #ca8a04);
}

.card-header.pink {
  background: linear-gradient(to right, #ec4899, #db2777);
}

.card-header.teal {
  background: linear-gradient(to right, #14b8a6, #0d9488);
}

.card-body {
  padding: 1.5rem;
}

.card-body h4 {
  font-size: 1.25rem;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.card-body p {
  color: #6b7280;
  font-size: 0.875rem;
  margin-bottom: 1rem;
}

.status {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
}

.status.completed {
  background: #dbeafe;
  color: #1e40af;
}

.status.developing {
  background: #fef3c7;
  color: #92400e;
}
</style>
