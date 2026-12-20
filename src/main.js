import { createApp } from 'vue'
import '@fontsource-variable/manrope'
import './style.css'
import App from './App.vue'
import { demoRepository, scenarios } from './infrastructure/demo.js'

/** @type {import('./application/contracts.js').IInvoiceService} */
const invoices = { getUrl: id => import.meta.env.BASE_URL + 'invoice-' + id + '.pdf' }
createApp(App, { repository: demoRepository, scenarios, invoices }).mount('#app')
