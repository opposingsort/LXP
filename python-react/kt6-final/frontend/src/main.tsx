import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// без StrictMode, иначе в dev websocket открывается два раза
createRoot(document.getElementById('root')!).render(<App />)
