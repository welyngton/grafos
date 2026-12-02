// Página inicial: o que é uma árvore e a terminologia básica, com um
// exemplo interativo (clique em um nó para ver suas propriedades).

import { SceneRenderer } from '../core/scene';

interface TNode { id: string; children: string[] }

// Árvore de exemplo (não binária) com rótulos em letras.
const T: Record<string, TNode> = {
  A: { id: 'A', children: ['B', 'C', 'D'] },
  B: { id: 'B', children: ['E', 'F'] },
  C: { id: 'C', children: ['G'] },
  D: { id: 'D', children: ['H', 'I', 'J'] },
  E: { id: 'E', children: [] },
  F: { id: 'F', children: ['K', 'L'] },
  G: { id: 'G', children: [] },
  H: { id: 'H', children: [] },
  I: { id: 'I', children: ['M'] },
  J: { id: 'J', children: [] },
  K: { id: 'K', children: [] },
  L: { id: 'L', children: [] },
  M: { id: 'M', children: [] },
};

const parentOf = (v: string) => Object.values(T).find((n) => n.children.includes(v))?.id ?? null;
const depth = (v: string): number => { const p = parentOf(v); return p ? 1 + depth(p) : 0; };
const height = (v: string): number => (T[v].children.length ? 1 + Math.max(...T[v].children.map(height)) : 0);
const descendants = (v: string): string[] => T[v].children.flatMap((c) => [c, ...descendants(c)]);
const ancestors = (v: string): string[] => { const p = parentOf(v); return p ? [p, ...ancestors(p)] : []; };

function positions() {
  const pos: Record<string, { x: number; y: number }> = {};
  let slot = 0;
  const walk = (v: string, d: number): number => {
    const ch = T[v].children;
    let x: number;
    if (!ch.length) x = slot++;
    else { const xs = ch.map((c) => walk(c, d + 1)); x = (xs[0] + xs[xs.length - 1]) / 2; }
    pos[v] = { x: x * 62, y: d * 80 };
    return x;
  };
  walk('A', 0);
  return pos;
}

export function mountHome(root: HTMLElement) {
  root.innerHTML = `
    <header class="hero">
      <div class="hero-text">
        <h1>Árvores: aprenda vendo</h1>
        <p class="lead">Um laboratório interativo de <b>árvores</b> em estruturas de dados e teoria dos grafos. Cada algoritmo é
        animado passo a passo, com o pseudocódigo destacado e implementações em <b>C, C++, Java, Python e TypeScript</b>.</p>
        <p>Nasceu de um trabalho de graduação de 2009 sobre <a href="#/bfs">Busca em Largura</a>, cujo
        <a href="#/original">código original em C</a> está disponível aqui.</p>
        <div class="hero-actions">
          <a class="btn primary" href="#/bfs">Começar pela Busca em Largura</a>
          <a class="btn" href="#/original">Ver o código original (2009)</a>
        </div>
      </div>
    </header>

    <section>
      <h2>O que é uma árvore?</h2>
      <p>Em teoria dos grafos, uma <b>árvore</b> é um grafo <b>conexo</b> e <b>sem ciclos</b>. Isso equivale a dizer que existe
      exatamente <b>um caminho</b> entre quaisquer dois vértices, e que uma árvore com <i>n</i> vértices tem <i>n − 1</i> arestas.</p>
      <p>Em estruturas de dados, costumamos escolher um vértice especial, a <b>raiz</b>, e desenhar a árvore "de cabeça para baixo".
      Clique em um nó abaixo para ver os termos usados.</p>
      <div class="term-grid">
        <div class="stage term-stage"></div>
        <div class="term-info" aria-live="polite"></div>
      </div>
    </section>

    <section>
      <h2>O que você encontra aqui</h2>
      <div class="cards links">
        <a class="card" href="#/grafos"><h3>Grafos</h3><p>Matriz e lista de adjacência ao vivo; inserir, remover, vizinhos e grau.</p></a>
        <a class="card" href="#/bfs"><h3>Busca em Largura ★</h3><p>O algoritmo do trabalho original. Fila, níveis e a árvore BFS.</p></a>
        <a class="card" href="#/dfs"><h3>Busca em Profundidade</h3><p>Pilha, recursão, tempos de descoberta e a árvore DFS.</p></a>
        <a class="card" href="#/agm"><h3>Árvore Geradora Mínima</h3><p>Prim e Kruskal em grafos com pesos que você mesmo edita.</p></a>
        <a class="card" href="#/abb"><h3>Árvore Binária de Busca</h3><p>Busca, inserção e remoção (com sucessor) animadas.</p></a>
        <a class="card" href="#/percursos"><h3>Percursos</h3><p>Pré-ordem, em-ordem, pós-ordem e por nível.</p></a>
        <a class="card" href="#/avl"><h3>Árvore AVL</h3><p>Fatores de balanceamento e rotações simples e duplas.</p></a>
        <a class="card" href="#/heap"><h3>Heap binário</h3><p>A árvore completa guardada num vetor; sobe, desce e constrói.</p></a>
        <a class="card" href="#/original"><h3>Trabalho original</h3><p>O plugin em C de 2009, com explicação linha a linha.</p></a>
      </div>
    </section>

    <section>
      <h2>Como usar</h2>
      <ul class="howto">
        <li>Use os botões <b>⏮ ◀ ▶ ▶| ⏭</b> ou o teclado (<kbd>←</kbd> <kbd>→</kbd> <kbd>espaço</kbd>) para navegar pelos passos.</li>
        <li>Nas páginas de grafos você pode <b>editar o grafo</b>: criar vértices, ligar arestas, arrastar e mudar pesos.</li>
        <li>A linha do pseudocódigo executada em cada passo fica destacada.</li>
        <li>Abaixo de cada animação há o código completo em várias linguagens, pronto para copiar.</li>
      </ul>
    </section>
  `;

  const stage = root.querySelector<HTMLElement>('.term-stage')!;
  const info = root.querySelector<HTMLElement>('.term-info')!;
  const r = new SceneRenderer(stage);
  const pos = positions();
  let sel = 'F';

  const draw = (animate: boolean) => {
    const anc = new Set(ancestors(sel));
    const desc = new Set(descendants(sel));
    const p = parentOf(sel);
    const sib = p ? T[p].children.filter((c) => c !== sel) : [];
    const nodes = Object.keys(T).map((v) => ({
      id: v, x: pos[v].x, y: pos[v].y, label: v,
      cls: v === sel ? 'current' : v === p ? 'found' : T[sel].children.includes(v) ? 'new' : anc.has(v) ? 'path' : desc.has(v) ? 'queued' : sib.includes(v) ? 'sibling' : '',
    }));
    const edges = Object.values(T).flatMap((n) => n.children.map((c) => ({ id: `${n.id}${c}`, a: n.id, b: c, cls: anc.has(n.id) && (anc.has(c) || c === sel) ? 'tree' : '' })));
    r.render({ nodes, edges }, animate);
    const leaf = !T[sel].children.length;
    const fmt = (xs: string[]) => (xs.length ? xs.join(', ') : '—');
    info.innerHTML = `
      <h3>Nó ${sel}${sel === 'A' ? ' (raiz)' : ''}${leaf ? ' (folha)' : ''}</h3>
      <dl>
        <dt><i class="sw n-found"></i>Pai</dt><dd>${p ?? '— (a raiz não tem pai)'}</dd>
        <dt><i class="sw n-new"></i>Filhos</dt><dd>${fmt(T[sel].children)}</dd>
        <dt><i class="sw n-sibling"></i>Irmãos</dt><dd>${fmt(sib)}</dd>
        <dt><i class="sw n-path"></i>Ancestrais</dt><dd>${fmt([...anc])}</dd>
        <dt><i class="sw n-queued"></i>Descendentes</dt><dd>${fmt([...desc])}</dd>
        <dt>Grau</dt><dd>${T[sel].children.length} (número de filhos)</dd>
        <dt>Profundidade</dt><dd>${depth(sel)} (arestas da raiz até ${sel})</dd>
        <dt>Altura</dt><dd>${height(sel)} (maior caminho de ${sel} até uma folha)</dd>
      </dl>
      <p class="muted">A altura da árvore é a altura da raiz: <b>${height('A')}</b>. Nós sem filhos são <b>folhas</b>
      (${Object.keys(T).filter((v) => !T[v].children.length).join(', ')}); os demais são <b>nós internos</b>.</p>`;
  };
  r.events.onNodeDown = (id) => { sel = id; draw(true); };
  draw(false);
}
