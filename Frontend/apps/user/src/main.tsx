import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@mantine/core/styles.css';
import './index.css'
import App from './App.tsx'

const urlParams = new URLSearchParams(window.location.search);
const tokenFromUrl = urlParams.get('token');
const authErrorFromUrl = urlParams.get('error');

if (tokenFromUrl) {
  localStorage.setItem('user_token', tokenFromUrl);
  sessionStorage.removeItem('user_auth_error');
  urlParams.delete('token');
  const query = urlParams.toString();
  window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);
}

if (authErrorFromUrl) {
  sessionStorage.setItem('user_auth_error', authErrorFromUrl);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
