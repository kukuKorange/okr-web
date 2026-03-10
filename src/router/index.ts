import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/auth/Login.vue'),
      meta: { public: true },
    },
    {
      path: '/home',
      name: 'Home',
      component: () => import('@/views/home/Dashboard.vue'),
    },
    {
      path: '/goals',
      name: 'GoalList',
      component: () => import('@/views/goal/GoalList.vue'),
    },
    {
      path: '/goals/:id',
      name: 'GoalDetail',
      component: () => import('@/views/goal/GoalDetail.vue'),
    },
    {
      path: '/projects',
      name: 'ProjectList',
      component: () => import('@/views/project/ProjectList.vue'),
    },
    {
      path: '/projects/:id',
      name: 'ProjectDetail',
      component: () => import('@/views/project/ProjectDetail.vue'),
    },
    {
      path: '/habits',
      name: 'Habits',
      component: () => import('@/views/habit/HabitView.vue'),
    },
    {
      path: '/todos',
      name: 'Todos',
      component: () => import('@/views/todo/TodoPage.vue'),
    },
    {
      path: '/family',
      name: 'Family',
      component: () => import('@/views/family/FamilyPage.vue'),
    },
    {
      path: '/me',
      name: 'Settings',
      component: () => import('@/views/settings/Settings.vue'),
    },
    {
      path: '/',
      redirect: '/home',
    },
  ],
})

router.beforeEach((to) => {
  const userStore = useUserStore()
  if (!to.meta.public && !userStore.isLoggedIn) {
    return '/login'
  }
})

export default router
