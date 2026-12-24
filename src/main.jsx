import { createRoot } from 'react-dom/client'
import '@fontsource-variable/plus-jakarta-sans'
import './index.css'
import App from './App.jsx'
import logo from './images/logo.png'

// Added here, not in index.html, so the icon stays inside the single offline file.
document.head.append(Object.assign(document.createElement('link'), { rel: 'icon', type: 'image/png', href: logo }))

createRoot(document.getElementById('root')).render(<App />)
