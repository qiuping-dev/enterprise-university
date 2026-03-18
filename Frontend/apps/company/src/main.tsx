import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@mantine/core/styles.css';
import './index.css'
import App from './App.tsx'

// 注意：token处理现在完全由 AuthContext 统一处理
// main.tsx 不再处理 token，避免与 AuthContext 冲突导致循环跳转问题

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
