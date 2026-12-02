// Componentes de interface compartilhados: painel de código em várias
// linguagens, pseudocódigo com destaque de linha, estruturas auxiliares
// (fila, pilha, listas) e o esqueleto padrão das páginas de algoritmo.

import hljs from 'highlight.js/lib/core';
import c from 'highlight.js/lib/languages/c';
import cpp from 'highlight.js/lib/languages/cpp';
import java from 'highlight.js/lib/languages/java';
import python from 'highlight.js/lib/languages/python';
import typescript from 'highlight.js/lib/languages/typescript';

hljs.registerLanguage('c', c);
hljs.registerLanguage('cpp', cpp);
hljs.registerLanguage('java', java);
hljs.registerLanguage('python', python);
hljs.registerLanguage('typescript', typescript);

export type Lang = 'c' | 'cpp' | 'java' | 'python' | 'typescript';
export type CodeSet = Record<Lang, string>;

export const LANGS: { id: Lang; name: string }[] = [
  { id: 'c', name: 'C' },
  { id: 'cpp', name: 'C++' },
  { id: 'java', name: 'Java' },
  { id: 'python', name: 'Python' },
  { id: 'typescript', name: 'TypeScript' },
];

/** Escapa texto para inserção segura em HTML. */
export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
}

export function highlight(code: string, lang: Lang): string {
  return hljs.highlight(code, { language: lang }).value;
}

// A linguagem escolhida é lembrada entre páginas (preferência do visitante).
function getLang(): Lang {
  try {
    const v = localStorage.getItem('arvores.lang') as Lang | null;
    if (v && LANGS.some((l) => l.id === v)) return v;
  } catch { /* armazenamento indisponível */ }
  return 'python';
}
function setLang(l: Lang) {
  try { localStorage.setItem('arvores.lang', l); } catch { /* ignora */ }
}

export interface ExtraTab {
  id: string;
  name: string;
  code: string;
  lang: Lang;
  note?: string;
}

/**
 * Painel com abas de linguagens. `extra` permite abas adicionais, como o
 * código original em C do trabalho de 2009 na página da busca em largura.
 */
export function codePanel(container: HTMLElement, code: CodeSet, extra: ExtraTab[] = []) {
  container.classList.add('code-panel');
  const tabs = document.createElement('div');
  tabs.className = 'tabs';
  tabs.setAttribute('role', 'tablist');
  const note = document.createElement('div');
  note.className = 'code-note';
  const pre = document.createElement('pre');
  const codeEl = document.createElement('code');
  pre.appendChild(codeEl);
  const copy = document.createElement('button');
  copy.className = 'copy-btn';
  copy.textContent = 'Copiar';
  container.append(tabs, note, copy, pre);

  const all: ExtraTab[] = [...LANGS.map((l) => ({ id: l.id, name: l.name, code: code[l.id], lang: l.id })), ...extra];
  let current = all.find((t) => t.id === getLang()) ?? all[0];

  const show = (t: ExtraTab) => {
    current = t;
    tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.id === t.id)));
    codeEl.className = `hljs language-${t.lang}`;
    codeEl.innerHTML = highlight(t.code.trim(), t.lang);
    note.innerHTML = t.note ?? '';
    note.style.display = t.note ? '' : 'none';
  };

  for (const t of all) {
    const b = document.createElement('button');
    b.textContent = t.name;
    b.dataset.id = t.id;
    b.setAttribute('role', 'tab');
    if (!LANGS.some((l) => l.id === t.id)) b.classList.add('tab-extra');
    b.addEventListener('click', () => {
      if (LANGS.some((l) => l.id === t.id)) setLang(t.id as Lang);
      show(t);
    });
    tabs.appendChild(b);
  }
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(current.code.trim());
      copy.textContent = 'Copiado!';
    } catch {
      copy.textContent = 'Não foi possível copiar';
    }
    setTimeout(() => (copy.textContent = 'Copiar'), 1500);
  });
  show(current);
  return { select: (id: string) => { const t = all.find((x) => x.id === id); if (t) show(t); } };
}

/** Pseudocódigo com destaque da linha executada no passo atual. */
export class Pseudo {
  private lines: HTMLElement[] = [];
  constructor(private container: HTMLElement) {
    container.classList.add('pseudo');
  }
  set(src: string[]) {
    this.container.innerHTML = '';
    this.lines = src.map((l, i) => {
      const d = document.createElement('div');
      d.className = 'pl';
      const n = document.createElement('span');
      n.className = 'ln';
      n.textContent = String(i + 1);
      const t = document.createElement('span');
      t.innerHTML = esc(l).replace(/(\/\/.*)$/, '<span class="pc">$1</span>');
      d.append(n, t);
      this.container.appendChild(d);
      return d;
    });
  }
  highlight(line?: number | number[]) {
    const set = new Set(line === undefined ? [] : Array.isArray(line) ? line : [line]);
    this.lines.forEach((d, i) => d.classList.toggle('on', set.has(i)));
  }
}

export interface AuxItem {
  label: string;
  values: (string | number)[];
  kind?: 'queue' | 'stack' | 'list';
  /** Índices de valores destacados. */
  hi?: number[];
  /** Índices de valores esmaecidos. */
  dim?: number[];
  empty?: string;
}

/** Desenha estruturas auxiliares (fila, pilha, listas) como "fichas". */
export function renderAux(container: HTMLElement, items: AuxItem[]) {
  container.innerHTML = '';
  for (const it of items) {
    const row = document.createElement('div');
    row.className = `aux-row aux-${it.kind ?? 'list'}`;
    const lab = document.createElement('div');
    lab.className = 'aux-label';
    lab.textContent = it.label;
    const vals = document.createElement('div');
    vals.className = 'aux-values';
    if (!it.values.length) {
      const e = document.createElement('span');
      e.className = 'aux-empty';
      e.textContent = it.empty ?? 'vazia';
      vals.appendChild(e);
    }
    it.values.forEach((v, i) => {
      const s = document.createElement('span');
      s.className = 'chip';
      if (it.hi?.includes(i)) s.classList.add('hi');
      if (it.dim?.includes(i)) s.classList.add('dim');
      s.textContent = String(v);
      vals.appendChild(s);
    });
    row.append(lab, vals);
    container.appendChild(row);
  }
}

export interface AlgoPage {
  toolbar: HTMLElement;
  stage: HTMLElement;
  hint: HTMLElement;
  msg: HTMLElement;
  pseudo: Pseudo;
  pseudoTitle: HTMLElement;
  aux: HTMLElement;
  player: HTMLElement;
  code: HTMLElement;
  theory: HTMLElement;
  legend: HTMLElement;
}

/** Monta o esqueleto padrão de uma página de algoritmo. */
export function algoPage(root: HTMLElement, title: string, intro: string): AlgoPage {
  root.innerHTML = `
    <header class="page-head">
      <h1>${title}</h1>
      <div class="intro">${intro}</div>
    </header>
    <section class="workbench">
      <div class="toolbar"></div>
      <div class="bench-grid">
        <div class="stage-wrap">
          <div class="stage"></div>
          <div class="hint"></div>
          <div class="legend"></div>
        </div>
        <aside class="side">
          <div class="msg" aria-live="polite"></div>
          <h3 class="pseudo-title">Pseudocódigo</h3>
          <div class="pseudo-box"></div>
          <div class="aux"></div>
        </aside>
      </div>
      <div class="player-box"></div>
    </section>
    <section class="code-section">
      <h2>Implementação</h2>
      <div class="code"></div>
    </section>
    <section class="theory"></section>
  `;
  const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s)!;
  return {
    toolbar: q('.toolbar'),
    stage: q('.stage'),
    hint: q('.hint'),
    msg: q('.msg'),
    pseudo: new Pseudo(q('.pseudo-box')),
    pseudoTitle: q('.pseudo-title'),
    aux: q('.aux'),
    player: q('.player-box'),
    code: q('.code'),
    theory: q('.theory'),
    legend: q('.legend'),
  };
}

/** Legenda de cores. Cada item: [classe CSS, texto]. */
export function legend(container: HTMLElement, items: [string, string][]) {
  container.innerHTML = items
    .map(([cls, t]) => `<span class="lg"><i class="sw ${cls}"></i>${esc(t)}</span>`)
    .join('');
}

/** Cria um botão na barra de ferramentas. */
export function button(parent: HTMLElement, label: string, onClick: () => void, cls = ''): HTMLButtonElement {
  const b = document.createElement('button');
  b.textContent = label;
  if (cls) b.className = cls;
  b.addEventListener('click', onClick);
  parent.appendChild(b);
  return b;
}

/** Lê uma lista de inteiros digitados ("50 30, 70"). */
export function parseInts(s: string): number[] {
  return (s.match(/-?\d+/g) ?? []).map(Number).filter((n) => Number.isFinite(n) && Math.abs(n) < 1000);
}

/** Gera `n` inteiros distintos aleatórios em [lo, hi]. */
export function randomDistinct(n: number, lo = 1, hi = 99): number[] {
  const s = new Set<number>();
  while (s.size < n) s.add(lo + Math.floor(Math.random() * (hi - lo + 1)));
  return [...s];
}
