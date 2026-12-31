<template>
  <div class="electricity">
    <header class="header">
      <div class="container">
        <router-link to="/" class="back">← 返回首页</router-link>
        <h1>电学模拟</h1>
      </div>
    </header>

    <main class="main">
      <div class="container">
        <h2>电学模型库</h2>
        <div class="grid">
          <router-link to="/electricity/coulomb-law" class="card">
            <div class="card-header amber"></div>
            <div class="card-body">
              <h4>库仑定律</h4>
              <p>点电荷、静电力、电场强度</p>
              <span class="status completed">已完成</span>
            </div>
          </router-link>

          <router-link to="/electricity/capacitor" class="card">
            <div class="card-header indigo"></div>
            <div class="card-body">
              <h4>电容器</h4>
              <p>电容、充电放电、能量存储</p>
              <span class="status completed">已完成</span>
            </div>
          </router-link>

          <router-link to="/electricity/rlc-circuit" class="card">
            <div class="card-header rose"></div>
            <div class="card-body">
              <h4>RLC电路</h4>
              <p>振荡电路、谐振频率、阻抗</p>
              <span class="status completed">已完成</span>
            </div>
          </router-link>

          <router-link to="/electricity/electromagnetic-induction" class="card">
            <div class="card-header lime"></div>
            <div class="card-body">
              <h4>电磁感应</h4>
              <p>法拉第定律、楞次定律、自感</p>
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
  name: 'Electricity'
}
</script>

<style scoped>
.electricity {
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

.card-header.amber {
  background: linear-gradient(to right, #f59e0b, #d97706);
}

.card-header.indigo {
  background: linear-gradient(to right, #6366f1, #4f46e5);
}

.card-header.rose {
  background: linear-gradient(to right, #f43f5e, #e11d48);
}

.card-header.lime {
  background: linear-gradient(to right, #84cc16, #65a30d);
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

.status.developing {
  background: #fef3c7;
  color: #92400e;
}

.status.completed {
  background: #dbeafe;
  color: #1e40af;
}
</style>
