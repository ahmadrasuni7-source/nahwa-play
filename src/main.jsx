import React from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import '@fontsource/nunito/latin-700.css'
import '@fontsource/nunito/latin-800.css'
import '@fontsource/amiri/arabic-400.css'
import './styles.css'
import App from './App.jsx'
import { StoreProvider } from './store.jsx'

registerSW({ immediate: true })
createRoot(document.getElementById('root')).render(
  <StoreProvider>
    <App />
  </StoreProvider>
)
