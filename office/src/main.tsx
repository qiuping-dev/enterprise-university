
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./i18n/react";
import { initializeLocale } from "./i18n/shared-locale";

const body = document.body;

if (body) {
  const prefersYaHeiSpacing = /windows/i.test(window.navigator.userAgent);
  body.dataset.letterSpacing = prefersYaHeiSpacing ? "yahei" : "default";
}

initializeLocale();

// 检查URL中是否包含token参数，在应用启动前处理
// 这样可以确保在 React 组件渲染之前，token 已经保存到 localStorage
const urlParams = new URLSearchParams(window.location.search);
const tokenFromUrl = urlParams.get('token');

if (tokenFromUrl) {
  localStorage.setItem('user_token', tokenFromUrl);
  urlParams.delete('token');
  const cleanUrl = window.location.pathname + 
    (urlParams.toString() ? '?' + urlParams.toString() : '') +
    (window.location.hash || '');
  window.history.replaceState({}, '', cleanUrl);
}

// 注意：登录状态检查现在由 AuthContext 统一处理
// 不再在 main.tsx 中重复检查，避免页面闪现问题

createRoot(document.getElementById("root")!).render(<App />);
  