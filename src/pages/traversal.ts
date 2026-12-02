// Página de percursos em árvore binária.

import { TraversalKind, traversalCode, traversalPseudo } from '../code/traversal';
import { BNode, clone, fromKeys } from '../core/bintree';
import { button, randomDistinct } from '../core/ui';
import { TFrame, mountTreePage } from './treepage';

const NAMES: Record<TraversalKind, string> = { pre: 'Pré-ordem', in: 'Em-ordem', post: 'Pós-ordem', level: 'Por nível' };

export function traversalFrames(root: BNode | null, kind: TraversalKind): TFrame[] {
  const tree = clone(root);
  const F: TFrame[] = [];
  const out: number[] = [];
  const visited = new Set<number>();
  const stack: BNode[] = [];
  const queue: BNode[] = [];

  const snap = (line: number | number[], msg: string, cur?: BNode | null) => {
    const cls: Record<number, string> = {};
    for (const n of stack) cls[n.id] = 'path';
    for (const id of visited) cls[id] = 'done';
    if (cur) cls[cur.id] = visited.has(cur.id) ? 'found' : 'current';
    const sub: Record<number, string> = {};
    let i = 1;
    for (const id of visited) sub[id] = `#${i++}`;
    F.push({
      tree, pseudo: kind, line, msg, opts: { cls, sub },
      aux: [
        kind === 'level'
          ? { label: 'Fila', values: queue.map((n) => n.key), kind: 'queue', empty: 'vazia' }
          : { label: 'Pilha de chamadas (base → topo)', values: stack.map((n) => n.key), kind: 'stack', empty: 'vazia' },
        { label: 'Saída', values: [...out], empty: '—', hi: out.length ? [out.length - 1] : [] },
      ],
    });
  };
  const visit = (n: BNode, line: number) => {
    out.push(n.key);
    visited.add(n.id);
    snap(line, `<b>Visita ${n.key}</b>. Saída: ${out.join(', ')}.`, n);
  };

  if (!tree) {
    snap(0, 'A árvore está vazia.');
    return F;
  }

  if (kind === 'level') {
    queue.push(tree);
    snap(1, `A fila começa com a raiz ${tree.key}.`);
    while (queue.length) {
      const n = queue.shift()!;
      snap([2, 3], `Desenfileiramos ${n.key}.`, n);
      visit(n, 4);
      if (n.left) { queue.push(n.left); snap(5, `Enfileiramos o filho esquerdo ${n.left.key}.`, n); }
      if (n.right) { queue.push(n.right); snap(6, `Enfileiramos o filho direito ${n.right.key}.`, n); }
    }
    snap(2, `Fila vazia: fim. <b>${NAMES[kind]}</b>: ${out.join(', ')}. É a busca em largura aplicada a uma árvore!`);
    return F;
  }

  // Linhas do pseudocódigo para "esq", "visita" e "dir" em cada percurso.
  const L = { pre: { v: 2, l: 3, r: 4 }, in: { l: 2, v: 3, r: 4 }, post: { l: 2, r: 3, v: 4 } }[kind];
  const rec = (n: BNode) => {
    stack.push(n);
    snap(0, `Chamada para ${n.key}.`, n);
    const order: ('v' | 'l' | 'r')[] = kind === 'pre' ? ['v', 'l', 'r'] : kind === 'in' ? ['l', 'v', 'r'] : ['l', 'r', 'v'];
    for (const step of order) {
      if (step === 'v') visit(n, L.v);
      else {
        const c = step === 'l' ? n.left : n.right;
        const side = step === 'l' ? 'esquerdo' : 'direito';
        if (c) {
          snap(L[step], `Em ${n.key}: descemos para o filho ${side} (${c.key}).`, n);
          rec(c);
        } else {
          snap([L[step], 1], `Em ${n.key}: o filho ${side} é nulo, a chamada retorna imediatamente.`, n);
        }
      }
    }
    stack.pop();
    snap(0, `Chamada de ${n.key} terminou.`, stack[stack.length - 1]);
  };
  rec(tree);
  const tip: Record<string, string> = {
    pre: 'A raiz sai primeiro: útil para copiar ou serializar a árvore.',
    in: 'Numa ABB, a saída está em ordem crescente!',
    post: 'A raiz sai por último: útil para liberar memória ou avaliar expressões.',
  };
  snap(0, `Fim. <b>${NAMES[kind]}</b>: ${out.join(', ')}. ${tip[kind]}`);
  return F;
}

export function mountTraversal(root: HTMLElement) {
  let kind: TraversalKind = 'in';
  return mountTreePage(root, {
    title: 'Percursos em árvores',
    intro: `
      <p>Percorrer uma árvore é visitar todos os nós exatamente uma vez. Nas três formas recursivas, a diferença é <b>quando</b>
      visitamos o nó em relação aos filhos: <b>antes</b> (pré-ordem), <b>entre</b> (em-ordem) ou <b>depois</b> (pós-ordem).
      O percurso <b>por nível</b> usa uma fila e é a própria busca em largura.</p>`,
    legend: [
      ['n-current', 'nó atual'],
      ['n-path', 'na pilha de chamadas'],
      ['n-done', 'já visitado (#ordem)'],
    ],
    code: traversalCode,
    pseudo: traversalPseudo,
    pseudoTitles: { pre: 'Pseudocódigo (pré-ordem)', in: 'Pseudocódigo (em-ordem)', post: 'Pseudocódigo (pós-ordem)', level: 'Pseudocódigo (por nível)' },
    initial: () => fromKeys([50, 30, 70, 20, 40, 60, 80, 35, 65]),
    initialMsg: 'Escolha um percurso e clique em <b>▶ Percorrer</b>.',
    controls: (api) => {
      const g = document.createElement('div');
      g.className = 'group';
      g.innerHTML = '<span class="group-label">Percurso:</span>';
      const seg = document.createElement('div');
      seg.className = 'segmented';
      (Object.keys(NAMES) as TraversalKind[]).forEach((k) => {
        const b = document.createElement('button');
        b.textContent = NAMES[k];
        b.setAttribute('aria-pressed', String(k === kind));
        b.addEventListener('click', () => {
          kind = k;
          seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
          api.play(traversalFrames(api.tree(), kind));
        });
        seg.appendChild(b);
      });
      g.appendChild(seg);
      button(g, '▶ Percorrer', () => api.play(traversalFrames(api.tree(), kind)), 'primary');
      api.toolbar.appendChild(g);
      const g2 = document.createElement('div');
      g2.className = 'group';
      button(g2, 'Nova árvore aleatória', () => {
        const ks = randomDistinct(7 + Math.floor(Math.random() * 4));
        api.set(fromKeys(ks), `Nova árvore (ABB com ${ks.join(', ')}). Escolha um percurso.`);
      });
      api.toolbar.appendChild(g2);
    },
    theory: `
      <h2>Para entender</h2>
      <div class="cards">
        <div class="card"><h3>Regra prática</h3><p>Imagine uma linha contornando a árvore pela esquerda. Pré-ordem anota o nó quando passa
          pela <b>esquerda</b> dele; em-ordem, quando passa <b>por baixo</b>; pós-ordem, quando passa pela <b>direita</b>.</p></div>
        <div class="card"><h3>Reconstrução</h3><p>Pré-ordem + em-ordem (com chaves distintas) determinam a árvore de forma única.
          Só pré-ordem e pós-ordem, em geral, não.</p></div>
        <div class="card"><h3>Complexidade</h3><p>Todos são <b>O(n)</b> em tempo. A memória extra é <b>O(h)</b> nos recursivos
          (pilha) e <b>O(largura)</b> no por nível (fila).</p></div>
        <div class="card"><h3>Ligação com grafos</h3><p>Pré-ordem é uma DFS na árvore; por nível é uma BFS.
          Veja <a href="#/bfs">Busca em Largura</a> e <a href="#/dfs">Busca em Profundidade</a>.</p></div>
      </div>`,
  });
}
