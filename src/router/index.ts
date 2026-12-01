import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import HomePage from '../views/HomePage.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/home',
    name: 'Home',
    component: HomePage,
  },
  {
    path: '/estudiantes',
    name: 'Estudiantes',
    component: () => import('../views/registros/Estudiantes.vue'),
  },
  {
    path: '/Bth',
    name: 'Bth',
    component: () => import('../views/registros/bth.vue'),
  },{
    path: '/guarderia',
    name: 'Guarderia',
    component: () => import('../views/registros/Guarderia.vue'),
  },{
    path: '/profesor',
    name: 'Profesor',
    component: () => import('../views/registros/Profesor.vue'),
  },{
    path: '/tarija',
    name: 'Tarija',
    component: () => import('../views/registros/tarija.vue'),
  },{
    path: '/usuarios',
    name: 'Usuarios',
    component: () => import('../views/registros/Usuarios.vue'),
  },{
    path: '/estudiantes',
    name: 'Estudiantes',
    component: () => import('../views/registros/Estudiantes.vue'),
  },{
    path: '/estudiantes',
    name: 'Estudiantes',
    component: () => import('../views/registros/Estudiantes.vue'),
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
