import { createApp } from 'vue'
import App from './App.vue'

import './assets/styles/base.css'
import { i18n } from './i18n'
import { clickOutside } from './directives/clickOutside'

const app = createApp(App)
app.use(i18n)
app.directive('click-outside', clickOutside)
app.mount('#app')
