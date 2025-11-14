import { createRouter, createWebHistory } from 'vue-router'
import Login from '../page/dangnhap.vue'
import Register from '../Page/Register.vue'
import Data from '../page/Data.vue'
import Home from '../page/Home.vue'

const routes = [
    { path: '/', name: 'Login', component: Login },
    { path: '/Register', name: 'Register', component: Register },
    {
        path: '/Data',
        name: 'Data',
        component: Data,
        meta: { requiresAuth: true }
    },
    {
        path: '/Home',
        name: 'Home',
        component: Home,
        meta: { requiresAuth: true }
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// 🛡️ Bảo vệ các route yêu cầu đăng nhập
router.beforeEach((to, from, next) => {
    const token = localStorage.getItem('access_token')
    if (to.meta.requiresAuth && !token) {
        next({ path: '/' }) // chuyển về trang đăng nhập
    } else {
        next()
    }
})

export default router
