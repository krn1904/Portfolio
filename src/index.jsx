import { createRoot } from 'react-dom/client'
import smoothscroll from 'smoothscroll-polyfill'
import App from './App'
import { ThemeProvider } from './contexts/theme'
import './index.css'

// Initialize smoothscroll polyfill for cross-browser support
smoothscroll.polyfill()

createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <App />
  </ThemeProvider>
)
