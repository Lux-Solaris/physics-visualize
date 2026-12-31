<template>
  <div class="mechanics">
    <header class="header">
      <div class="container">
        <router-link to="/" class="back">← 返回首页</router-link>
        <h1>力学模拟</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <h2>力学模型库</h2>
        <div class="grid">
          <router-link to="/mechanics/harmonic-motion" class="card">
            <div class="card-header blue"></div>
            <div class="card-body">
              <h4>简谐振动</h4>
              <p>弹簧振子、阻尼振动、能量转换</p>
              <span class="status completed">已完成</span>
            </div>
          </router-link>

          <router-link to="/mechanics/simple-pendulum" class="card">
            <div class="card-header purple"></div>
            <div class="card-body">
              <h4>单摆运动</h4>
              <p>单摆周期、摆长影响、重力加速度</p>
              <span class="status completed">已完成</span>
            </div>
          </router-link>

          <router-link to="/mechanics/rigid-body-rotation" class="card">
            <div class="card-header green"></div>
            <div class="card-body">
              <h4>刚体转动</h4>
              <p>转动惯量、角动量守恒、力矩</p>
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
  name: 'Mechanics'
}
</script>

<style scoped>
.mechanics {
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

.card-header.blue {
  background: linear-gradient(to right, #3b82f6, #2563eb);
}

.card-header.purple {
  background: linear-gradient(to right, #8b5cf6, #7c3aed);
}

.card-header.green {
  background: linear-gradient(to right, #10b981, #059669);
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
