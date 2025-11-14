// src/main.js
import { createApp } from 'vue'
import './style.css'   // hoặc index.css
import App from './App.vue'
import router from './router'
import '../src/styles/tailwind.css'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'

const app = createApp(App)
app.use(router)
app.use(Antd)
app.mount('#app')
