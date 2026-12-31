# Physics Visualization System / 大学物理可视化模拟系统

Interactive university-physics simulations built with Vue 3, Vue Router and Vite.
Each topic is a standalone `<canvas>` page with adjustable parameters and live numerical readouts.

交互式大学物理模拟与可视化前端，使用 Vue 3 + Vue Router + Vite 构建。
每个知识点都是一个独立的 `<canvas>` 模拟页面，可调节参数、实时观察物理过程。

## User Manual / 用户手册

See [`document.pdf`](document.pdf) for the user manual (20 pages, Chinese).
使用说明请参见 [`document.pdf`](document.pdf)（共 20 页，中文）。

## Getting Started / 运行

```bash
npm install
npm run dev      # dev server, default http://localhost:5173 / 开发服务器
npm run build    # production build to dist/ / 生产构建
npm run preview  # preview the build / 预览构建结果
```

Requires Node.js 18+. / 需要 Node.js 18+。

## Project Structure / 目录结构

```
index.html                 page entry / 页面入口
vite.config.js             Vite config (port 5173) / Vite 配置
src/main.js                app entry + route table / 应用入口与路由表
src/App.vue                root component + global styles / 根组件与全局样式
src/views/                 physics module pages / 各物理模块页面
  Home.vue                 landing page (topic navigation) / 首页
  Mechanics.vue            mechanics overview / 力学总览
  Thermodynamics.vue       thermodynamics overview / 热学总览
  Optics.vue               optics overview / 光学总览
  Electricity.vue          electromagnetism overview / 电磁学总览
  ElectromagneticWaves.vue EM waves overview / 电磁波总览
  *.vue                    individual simulations / 具体模拟页面
```

## Physics Modules / 物理模块

| Field / 领域 | Route / 路由 | Simulations / 模拟内容 |
| --- | --- | --- |
| Mechanics / 力学 | `/mechanics` | Harmonic motion, simple pendulum, rigid-body rotation / 简谐振动、单摆、刚体转动 |
| Thermodynamics / 热学 | `/thermodynamics` | Carnot cycle, ideal gas / 卡诺循环、理想气体 |
| Optics / 光学 | `/optics` | Refraction, lens imaging, interference, diffraction / 折射、透镜成像、干涉、衍射 |
| Electromagnetism / 电磁学 | `/electricity` | Coulomb's law, capacitor, RLC circuit, electromagnetic induction / 库仑定律、电容器、RLC 电路、电磁感应 |
| EM Waves / 电磁波 | `/electromagnetic-waves` | Wave propagation, polarization, reflection & refraction, interference / 波传播、偏振、反射与折射、干涉 |
