import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles/global.css'
import './treinar.css'
import TreinarApp from './TreinarApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TreinarApp />
  </StrictMode>
)
