// File Name : ./main.js



import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createVuetify } from 'vuetify'

import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'

import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'

import './style.css'
import App from './App.vue'

const vuetify = createVuetify({
  components,
  directives,

  theme: {
    defaultTheme: 'light',

    themes: {
      light: {
        colors: {
          primary: 'rgb(25, 111, 210)',
          secondary: 'rgb(71, 73, 105)',
        }
      }
    }
  }
})

const app = createApp(App)

app.use(createPinia())
app.use(vuetify)

app.mount('#app')