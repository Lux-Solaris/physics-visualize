import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import App from './App.vue'
import Home from './views/Home.vue'
import Mechanics from './views/Mechanics.vue'
import HarmonicMotion from './views/HarmonicMotion.vue'
import SimplePendulum from './views/SimplePendulum.vue'
import RigidBodyRotation from './views/RigidBodyRotation.vue'
import Thermodynamics from './views/Thermodynamics.vue'
import CarnotCycle from './views/CarnotCycle.vue'
import IdealGas from './views/IdealGas.vue'
import Optics from './views/Optics.vue'
import Refraction from './views/Refraction.vue'
import LensImaging from './views/LensImaging.vue'
import Interference from './views/Interference.vue'
import Diffraction from './views/Diffraction.vue'
import Electricity from './views/Electricity.vue'
import CoulombLaw from './views/CoulombLaw.vue'
import Capacitor from './views/Capacitor.vue'
import RLCCircuit from './views/RLCCircuit.vue'
import ElectromagneticInduction from './views/ElectromagneticInduction.vue'
import ElectromagneticWaves from './views/ElectromagneticWaves.vue'
import EMWavePropagation from './views/EMWavePropagation.vue'
import EMPolarization from './views/EMPolarization.vue'
import EMReflectionRefraction from './views/EMReflectionRefraction.vue'
import EMInterference from './views/EMInterference.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/mechanics', component: Mechanics },
  { path: '/mechanics/harmonic-motion', component: HarmonicMotion },
  { path: '/mechanics/simple-pendulum', component: SimplePendulum },
  { path: '/mechanics/rigid-body-rotation', component: RigidBodyRotation },
  { path: '/thermodynamics', component: Thermodynamics },
  { path: '/thermodynamics/carnot-cycle', component: CarnotCycle },
  { path: '/thermodynamics/ideal-gas', component: IdealGas },
  { path: '/optics', component: Optics },
  { path: '/optics/refraction', component: Refraction },
  { path: '/optics/lens-imaging', component: LensImaging },
  { path: '/optics/interference', component: Interference },
  { path: '/optics/diffraction', component: Diffraction },
  { path: '/electricity', component: Electricity },
  { path: '/electricity/coulomb-law', component: CoulombLaw },
  { path: '/electricity/capacitor', component: Capacitor },
  { path: '/electricity/rlc-circuit', component: RLCCircuit },
  { path: '/electricity/electromagnetic-induction', component: ElectromagneticInduction },
  { path: '/electromagnetic-waves', component: ElectromagneticWaves },
  { path: '/electromagnetic-waves/wave-propagation', component: EMWavePropagation },
  { path: '/electromagnetic-waves/polarization', component: EMPolarization },
  { path: '/electromagnetic-waves/reflection-refraction', component: EMReflectionRefraction },
  { path: '/electromagnetic-waves/interference', component: EMInterference }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

const app = createApp(App)
app.use(router)
app.mount('#app')
