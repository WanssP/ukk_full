import { createApp } from 'vue'
import App from './App.vue'
import router from './components/router/index.js'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import 'bootstrap-icons/font/bootstrap-icons.css'
import './assets/book.css'
import './assets/admin.css'


const app = createApp(App)
app.use(router)
app.mount('#app')