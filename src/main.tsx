import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

const root = document.getElementById('root');
if (!root) throw new Error('Elemento #root não encontrado.');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Estado carregando (A95): inicialização concluída — remove o skeleton
// inicial do HTML (sem ele, a tela nunca fica presa em "Carregando…").
document.querySelector('[data-estado="carregando"]')?.remove();
