import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './index.css';

const elemenAkar = document.getElementById('root');
if (!elemenAkar) {
  throw new Error('Elemen #root tidak ditemukan pada dokumen HTML.');
}

ReactDOM.createRoot(elemenAkar).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
