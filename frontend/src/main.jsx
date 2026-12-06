import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { SiteProvider } from './context/SiteContext';
import { initTheme } from './utils/theme';
import './styles/variables.css';
import './styles/global.css';
import './styles/navbar.css';
import './styles/products.css';
import './styles/responsive.css';

initTheme(); // colours + fonts from the admin panel, applied before the first paint

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <SiteProvider>
        <App />
      </SiteProvider>
    </BrowserRouter>
  </React.StrictMode>
);