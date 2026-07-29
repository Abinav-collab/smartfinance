import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import "@fontsource/inter";
import "./styles/reset.css";
import "./styles/variables.css";
import "./styles/login.css";
import "./styles/responsive.css";
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; 

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
