// Ponto de entrada: menu lateral, tema claro/escuro e roteamento por hash
// (#/bfs, #/abb, ...). O roteamento por hash funciona no GitHub Pages sem
// configuração extra de servidor.

import './style.css';
import { mountAbout } from './pages/about';
import { mountBfs } from './pages/bfs';
import { mountDfs } from './pages/dfs';
import { mountDijkstra } from './pages/dijkstra';
import { mountGraphs } from './pages/graphs';
import { mountHome } from './pages/home';
import { mountMst } from './pages/mst';
import { mountOriginal } from './pages/original';

type Mount = (root: HTMLElement) => (() => void) | void;

interface Route { path: string; title: string; mount: Mount; group: string; icon?: string }

const ROUTES: Route[] = [
  { path: '', title: 'Início', mount: mountHome, group: 'Fundamentos' },
  { path: 'grafos', title: 'Representação e operações', mount: mountGraphs, group: 'Fundamentos' },
  { path: 'bfs', title: 'Busca em Largura', mount: mountBfs, group: 'Buscas em grafos', icon: '★' },
  { path: 'dfs', title: 'Busca em Profundidade', mount: mountDfs, group: 'Buscas em grafos' },
  { path: 'dijkstra', title: 'Caminhos mínimos (Dijkstra)', mount: mountDijkstra, group: 'Grafos com pesos' },
  { path: 'agm', title: 'Árvore Geradora Mínima', mount: mountMst, group: 'Grafos com pesos' },
  { path: 'original', title: 'Código original em C (2009)', mount: mountOriginal, group: 'Trabalho original', icon: '📜' },
  { path: 'sobre', title: 'Sobre e créditos', mount: mountAbout, group: 'Trabalho original' },
];

const app = document.getElementById('app')!;
app.innerHTML = `
  <a class="skip" href="#conteudo">Pular para o conteúdo</a>
  <header class="topbar">
    <button class="menu-btn" aria-label="Abrir menu" aria-expanded="false">☰</button>
    <a class="brand" href="#/"><span class="logo" aria-hidden="true">
      <svg viewBox="0 0 32 32" width="28" height="28"><g stroke="currentColor" stroke-width="2.4" fill="none">
      <line x1="7" y1="9" x2="24" y2="6"/><line x1="7" y1="9" x2="9" y2="25"/><line x1="24" y1="6" x2="26" y2="21"/><line x1="9" y1="25" x2="26" y2="21"/><line x1="7" y1="9" x2="26" y2="21"/></g>
      <g fill="currentColor"><circle cx="7" cy="9" r="4"/><circle cx="24" cy="6" r="3.5"/><circle cx="9" cy="25" r="3.5"/><circle cx="26" cy="21" r="3.5"/></g></svg>
    </span>Grafos</a>
    <a class="orig-link" href="#/original" title="Código original em C do trabalho de 2009">📜 Código original (C)</a>
    <button class="theme-btn" aria-label="Alternar tema claro/escuro" title="Alternar tema">◐</button>
  </header>
  <nav class="sidebar" aria-label="Navegação principal"></nav>
  <main id="conteudo" class="content" tabindex="-1"></main>
`;

const nav = app.querySelector<HTMLElement>('.sidebar')!;
const main = app.querySelector<HTMLElement>('.content')!;
const menuBtn = app.querySelector<HTMLButtonElement>('.menu-btn')!;

// Menu agrupado
let lastGroup = '';
let html = '';
for (const r of ROUTES) {
  if (r.group !== lastGroup) {
    if (lastGroup) html += '</ul>';
    html += `<h4>${r.group}</h4><ul>`;
    lastGroup = r.group;
  }
  html += `<li><a href="#/${r.path}" data-path="${r.path}">${r.icon ? `<span class="ico">${r.icon}</span>` : ''}${r.title}</a></li>`;
}
nav.innerHTML = html + '</ul><p class="nav-foot">Trabalho de Algoritmos e Teoria dos Grafos · BCC/UFPR · 2009</p>';

menuBtn.addEventListener('click', () => {
  const open = document.body.classList.toggle('nav-open');
  menuBtn.setAttribute('aria-expanded', String(open));
});

// Tema: segue o sistema, mas o visitante pode fixar claro/escuro.
const themeBtn = app.querySelector<HTMLButtonElement>('.theme-btn')!;
try {
  const t = localStorage.getItem('grafos.theme');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
} catch { /* ignora */ }
themeBtn.addEventListener('click', () => {
  const cur = document.documentElement.dataset.theme
    ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('grafos.theme', next); } catch { /* ignora */ }
});

let cleanup: (() => void) | void;

function route() {
  const path = location.hash.replace(/^#\/?/, '').split('?')[0];
  const r = ROUTES.find((x) => x.path === path) ?? ROUTES[0];
  if (typeof cleanup === 'function') cleanup();
  main.innerHTML = '';
  const page = document.createElement('div');
  page.className = `page page-${r.path || 'home'}`;
  main.appendChild(page);
  cleanup = r.mount(page);
  document.title = r.path ? `${r.title} · Grafos` : 'Grafos: aprenda vendo';
  nav.querySelectorAll('a').forEach((a) => a.classList.toggle('active', a.dataset.path === r.path));
  document.body.classList.remove('nav-open');
  menuBtn.setAttribute('aria-expanded', 'false');
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
