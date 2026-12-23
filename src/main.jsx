import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './ui-styles.css'
import { setUpApp } from './lib/install'

setUpApp()

// One URL per page: /skills/ and /skills.html both become /skills
{
  const { pathname, search, hash } = window.location
  const clean = pathname.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/(.)\/+$/, '$1')
  if (clean !== pathname) window.history.replaceState(null, '', clean + search + hash)
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
