import React from 'react'
import ReactDOM from 'react-dom/client'
import GameApp from './game/GameApp.tsx'
import './index.css'
import { ErrorBoundary } from './ErrorBoundary.tsx'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <GameApp />
    </ErrorBoundary>
  </React.StrictMode>,
)
