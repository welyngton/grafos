// Página inicial: o que é um grafo e a terminologia básica, com um exemplo
// interativo (clique em um vértice para ver suas propriedades).

import { SceneRenderer } from '../core/scene';

// Grafo de exemplo com dois componentes conexos e um ciclo, para que todos
// os termos (grau, vizinhança, componente, ciclo, vértice isolado) apareçam.
const POS: Record<number, [number, number]> = {
  0: [60, 60], 1: [200, 30], 2: [140, 170], 3: [300, 140], 4: [260, 270],
  5: [420, 60], 6: [430, 230], 7: [560, 150], 8: [560, 290],
};
const EDGES: [number, number][] = [
  [0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [3, 4], [5, 7], [6, 7],
];
const N = Object.keys(POS).length;

const neighbors = (v: number) =>
  EDGES.flatMap(([a, b]) => (a === v ? [b] : b === v ? [a] : [])).sort((x, y) => x - y);

/** Componentes conexos por busca em largura. */
function components(): number[][] {
  const seen = Array(N).fill(false);
  const out: number[][] = [];
  for (let s = 0; s < N; s++) {
    if (seen[s]) continue;
    const comp: number[] = [];
    const q = [s];
    seen[s] = true;
    while (q.length) {
      const u = q.shift()!;
      comp.push(u);
      for (const w of neighbors(u)) if (!seen[w]) { seen[w] = true; q.push(w); }
    }
    out.push(comp.sort((a, b) => a - b));
  }
  return out;
}

/** Distâncias (em arestas) a partir de s; -1 se inalcançável. */
function distances(s: number): number[] {
  const d = Array(N).fill(-1);
  d[s] = 0;
  const q = [s];
  while (q.length) {
    const u = q.shift()!;
    for (const w of neighbors(u)) if (d[w] < 0) { d[w] = d[u] + 1; q.push(w); }
  }
  return d;
}

export function mountHome(root: HTMLElement) {
  root.innerHTML = `
    <header class="hero">
      <div class="hero-text">
        <h1>Grafos: aprenda vendo</h1>
        <p class="lead">Um laboratório interativo de <b>teoria dos grafos</b>. Cada algoritmo é animado passo a passo,
        com o pseudocódigo destacado e implementações em <b>C, C++, Java, Python e TypeScript</b>. Tudo roda no seu navegador.</p>
        <p>Nasceu de um trabalho de graduação de 2009 sobre <a href="#/bfs">Busca em Largura</a>, cujo
        <a href="#/original">código original em C</a> está disponível aqui.</p>
        <div class="hero-actions">
          <a class="btn primary" href="#/grafos">Começar pela representação</a>
          <a class="btn" href="#/bfs">Ir para a Busca em Largura</a>
        </div>
      </div>
    </header>

    <section>
      <h2>O que é um grafo?</h2>
      <p>Um <b>grafo</b> <i>G = (V, E)</i> é formado por um conjunto de <b>vértices</b> <i>V</i> e um conjunto de <b>arestas</b> <i>E</i>,
      em que cada aresta liga dois vértices. Grafos modelam redes de todo tipo: estradas entre cidades, amizades, páginas da web,
      dependências entre tarefas.</p>
      <p>Neste aplicativo os grafos são <b>simples</b> (sem laços nem arestas repetidas) e <b>não direcionados</b>, e os vértices são
      numerados de 0 a <i>n</i> − 1, como no programa <i>Grafo</i> do trabalho original. Clique em um vértice abaixo para ver os termos usados.</p>
      <div class="term-grid">
        <div class="stage term-stage"></div>
        <div class="term-info" aria-live="polite"></div>
      </div>
    </section>

    <section>
      <h2>O que você encontra aqui</h2>
      <div class="cards links">
        <a class="card" href="#/grafos"><h3>Representação</h3><p>Matriz e lista de adjacência ao vivo; inserir, remover, vizinhos e grau.</p></a>
        <a class="card" href="#/bfs"><h3>Busca em Largura ★</h3><p>O algoritmo do trabalho original. Fila, níveis e distâncias.</p></a>
        <a class="card" href="#/dfs"><h3>Busca em Profundidade</h3><p>Pilha, recursão e tempos de descoberta e término.</p></a>
        <a class="card" href="#/dijkstra"><h3>Caminhos mínimos</h3><p>Dijkstra em grafos com pesos que você mesmo edita.</p></a>
        <a class="card" href="#/agm"><h3>Árvore Geradora Mínima</h3><p>Prim e Kruskal: ligar todos os vértices com o menor custo.</p></a>
        <a class="card" href="#/original"><h3>Trabalho original</h3><p>O plugin em C de 2009, com explicação linha a linha.</p></a>
      </div>
    </section>

    <section>
      <h2>Como usar</h2>
      <ul class="howto">
        <li>Use os botões <b>⏮ ◀ ▶ ▶| ⏭</b> ou o teclado (<kbd>←</kbd> <kbd>→</kbd> <kbd>espaço</kbd>) para navegar pelos passos.</li>
        <li>Em todas as páginas você pode <b>editar o grafo</b>: criar vértices, ligar arestas, arrastar e mudar pesos.</li>
        <li>A linha do pseudocódigo executada em cada passo fica destacada.</li>
        <li>Abaixo de cada animação há o código completo em várias linguagens, pronto para copiar.</li>
      </ul>
    </section>
  `;

  const stage = root.querySelector<HTMLElement>('.term-stage')!;
  const info = root.querySelector<HTMLElement>('.term-info')!;
  const r = new SceneRenderer(stage);
  const comps = components();
  const m = EDGES.length;
  // Um grafo com n vértices, m arestas e c componentes tem ciclo se e só se m > n − c.
  const hasCycle = m > N - comps.length;
  let sel = 1;

  const draw = (animate: boolean) => {
    const viz = neighbors(sel);
    const comp = comps.find((c) => c.includes(sel))!;
    const dist = distances(sel);
    const nodes = Object.entries(POS).map(([k, [x, y]]) => {
      const v = Number(k);
      return {
        id: k, x, y, label: k,
        badge: dist[v] > 0 ? `d=${dist[v]}` : undefined,
        cls: v === sel ? 'current' : viz.includes(v) ? 'new' : comp.includes(v) ? 'queued' : '',
      };
    });
    const edges = EDGES.map(([a, b]) => ({ id: `${a}-${b}`, a: String(a), b: String(b), cls: a === sel || b === sel ? 'tree' : '' }));
    r.render({ nodes, edges }, animate);
    const fmt = (xs: number[]) => (xs.length ? xs.join(', ') : '—');
    const far = Math.max(...dist);
    info.innerHTML = `
      <h3>Vértice ${sel}${viz.length ? '' : ' (isolado)'}</h3>
      <dl>
        <dt><i class="sw n-new"></i>Vizinhos</dt><dd>${fmt(viz)}</dd>
        <dt><i class="sw e-tree"></i>Arestas incidentes</dt><dd>${viz.length ? viz.map((w) => `${Math.min(sel, w)}–${Math.max(sel, w)}`).join(', ') : '—'}</dd>
        <dt>Grau</dt><dd>${viz.length}</dd>
        <dt><i class="sw n-queued"></i>Componente conexo</dt><dd>{${comp.join(', ')}}</dd>
                <dt>Excentricidade</dt><dd>${far}</dd>
      </dl>
      <p class="muted">O <b>grau</b> é o número de arestas incidentes. O rótulo <b>d=…</b> é a <b>distância</b> até ${sel} (arestas do
      menor caminho) e a <b>excentricidade</b> é a maior delas.</p>
      <p class="muted">O grafo tem <b>${N}</b> vértices e <b>${m}</b> arestas. A soma dos graus é
      <b>${2 * m}</b> = 2 × ${m}, porque cada aresta conta para os dois extremos. Há <b>${comps.length}</b> componentes conexos,
      então o grafo <b>não é conexo</b>, e ${hasCycle ? 'ele <b>tem ciclo</b> (por exemplo 0–1–2–0)' : 'não tem ciclos'}.
      Um grafo conexo e sem ciclos é uma <b>árvore</b>, como as que aparecem nas buscas e na árvore geradora mínima.</p>`;
  };
  r.events.onNodeDown = (id) => { sel = Number(id); draw(true); };
  draw(false);
}
