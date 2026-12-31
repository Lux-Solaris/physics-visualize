<template>
  <div class="home">
    <header class="header">
      <div class="container">
        <h1>大学物理可视化模拟系统</h1>
        <p>交互式物理模拟与可视化学习</p>
      </div>
    </header>

    <main class="main">
      <section class="hero">
        <h2>探索物理世界的奥秘</h2>
        <p>通过交互式模拟与可视化技术，直观理解抽象物理概念与复杂过程</p>
      </section>

      <section class="categories">
        <h3>选择物理领域</h3>
        <div class="grid">
          <router-link to="/mechanics" class="card">
            <div class="card-header blue"></div>
            <div class="card-body">
              <div class="icon-wrapper">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"></path>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z"></path>
                </svg>
              </div>
              <h4>力学</h4>
              <p>简谐振动、单摆、刚体转动等经典力学模型</p>
            </div>
          </router-link>

          <router-link to="/thermodynamics" class="card">
            <div class="card-header red"></div>
            <div class="card-body">
              <div class="icon-wrapper">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"></path>
                  <path d="M12 14V3"></path>
                  <path d="M12 22a4 4 0 0 0 4-4"></path>
                </svg>
              </div>
              <h4>热学</h4>
              <p>卡诺热机、理想气体状态方程、热力学过程</p>
            </div>
          </router-link>

          <router-link to="/optics" class="card">
            <div class="card-header cyan"></div>
            <div class="card-body">
              <div class="icon-wrapper">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                  <circle cx="12" cy="12" r="3"></circle>
                </svg>
              </div>
              <h4>光学</h4>
              <p>光的折射、透镜成像、干涉与衍射</p>
            </div>
          </router-link>

          <router-link to="/electricity" class="card">
            <div class="card-header amber"></div>
            <div class="card-body">
              <div class="icon-wrapper">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path>
                </svg>
              </div>
              <h4>电学</h4>
              <p>库仑定律、电容器、RLC电路、电磁感应</p>
            </div>
          </router-link>

          <router-link to="/electromagnetic-waves" class="card">
            <div class="card-header purple"></div>
            <div class="card-body">
              <div class="icon-wrapper">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path>
                  <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path>
                  <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"></path>
                  <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"></path>
                </svg>
              </div>
              <h4>电磁波</h4>
              <p>电磁波传播、偏振、反射与折射、干涉</p>
            </div>
          </router-link>
        </div>
      </section>
    </main>

    <footer class="footer">
      <p>大学物理可视化模拟系统. 专为物理学习与教学设计.</p>
    </footer>
  </div>
</template>

<script>
export default {
  name: 'Home'
}
</script>

<style scoped>
.home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.header {
  background: white;
  padding: 1.5rem 0;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.header h1 {
  font-size: 1.5rem;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.header p {
  color: #6b7280;
  font-size: 0.875rem;
}

.main {
  flex: 1;
  padding: 3rem 1rem;
}

.hero {
  text-align: center;
  margin-bottom: 4rem;
}

.hero h2 {
  font-size: 2.5rem;
  color: #1f2937;
  margin-bottom: 1rem;
}

.hero p {
  color: #6b7280;
  font-size: 1.125rem;
  max-width: 600px;
  margin: 0 auto;
}

.categories h3 {
  font-size: 1.5rem;
  color: #1f2937;
  margin-bottom: 2rem;
  text-align: center;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}

.card {
  background: white;
  border-radius: 0.75rem;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  overflow: hidden;
  transition: transform 0.3s, box-shadow 0.3s;
  cursor: pointer;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 12px rgba(0,0,0,0.15);
}

.card-header {
  height: 0.5rem;
}

.card-header.blue {
  background: linear-gradient(to right, #3b82f6, #2563eb);
}

.card-header.red {
  background: linear-gradient(to right, #ef4444, #dc2626);
}

.card-header.cyan {
  background: linear-gradient(to right, #06b6d4, #0891b2);
}

.card-header.amber {
  background: linear-gradient(to right, #f59e0b, #d97706);
}

.card-header.purple {
  background: linear-gradient(to right, #8b5cf6, #7c3aed);
}

.card-body {
  padding: 1.5rem;
}

.icon-wrapper {
  width: 48px;
  height: 48px;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 0.75rem;
  background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(59, 130, 246, 0.05));
}

.card:nth-child(2) .icon-wrapper {
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(239, 68, 68, 0.05));
}

.card:nth-child(3) .icon-wrapper {
  background: linear-gradient(135deg, rgba(6, 182, 212, 0.1), rgba(6, 182, 212, 0.05));
}

.card:nth-child(4) .icon-wrapper {
  background: linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(245, 158, 11, 0.05));
}

.card:nth-child(5) .icon-wrapper {
  background: linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(139, 92, 246, 0.05));
}

.icon {
  width: 28px;
  height: 28px;
}

.card:nth-child(1) .icon {
  color: #3b82f6;
}

.card:nth-child(2) .icon {
  color: #ef4444;
}

.card:nth-child(3) .icon {
  color: #06b6d4;
}

.card:nth-child(4) .icon {
  color: #f59e0b;
}

.card:nth-child(5) .icon {
  color: #8b5cf6;
}

.card-body h4 {
  font-size: 1.25rem;
  color: #1f2937;
  margin-bottom: 0.5rem;
}

.card-body p {
  color: #6b7280;
  font-size: 0.875rem;
}

.footer {
  background: white;
  padding: 2rem 1rem;
  text-align: center;
  color: #6b7280;
  border-top: 1px solid #e5e7eb;
}
</style>
