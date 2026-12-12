import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initAuth } from './auth'

const root = createRoot(document.getElementById('root')!)

// Log in first; the app is only shown to logged-in users
initAuth().then(
  () =>
    root.render(
      <StrictMode>
        <App />
      </StrictMode>,
    ),
  (error) => {
    console.error('Login failed', error)
    root.render(
      <main className="app">
        <h1>Roadmap</h1>
        <p className="sync-status sync-error">
          Could not reach the login server. Are the backend and Keycloak running? Reload the page to try again.
        </p>
      </main>,
    )
  },
)
