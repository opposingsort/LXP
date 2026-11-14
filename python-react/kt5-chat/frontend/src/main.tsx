import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// без StrictMode: в dev он открывает сокет два раза и в чате лишние "вошел/вышел"
createRoot(document.getElementById('root')!).render(<App />)
