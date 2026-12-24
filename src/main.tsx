import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './style.css';
import './memory.css';
import './tasks.css';
import './research.css';
import './chat.css';
import './files.css';
import './analytics.css';
import './dashboard.css';
import './code.css';
import './search.css';
import './auth.css';

createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>);
