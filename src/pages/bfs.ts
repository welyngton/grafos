// Página da busca em largura: o algoritmo do trabalho original de 2009.

import { bfsCode, bfsPseudo } from '../code/bfs';
import { GraphModel, ekey } from '../core/graph';
import { GFrame, mountGraphPage } from './graphpage';
import originalC from '../../trabalho-original/BuscaLargura_rarot05_rivfo05_wepra05.c?raw';

/**
 * Gera os passos da BFS. Cada passo guarda as classes visuais de vértices e
 * arestas, a fila e a linha do pseudocódigo correspondente.
 */
export function bfsFrames(g: GraphModel, s: number): GFrame[] {
  const n = g.size;
  const frames: GFrame[] = [];
  const marca = Array(n).fill(false);
  const dist: number[] = Array(n).fill(-1);
  const pai: (number | null)[] = Array(n).fill(null);
  const done = Array(n).fill(false);
  const fila: number[] = [];
  const tree = new Set<string>();
  let cur: number | null = null;
  let active: string | null = null;
  const seen = new Set<string>(); // arestas examinadas que não entraram na árvore

  const snap = (line: number | number[], msg: string, extra: Partial<GFrame> = {}) => {
    const nodeCls: Record<number, string> = {};
    const badge: Record<number, string> = {};
    for (let v = 0; v < n; v++) {
      if (v === cur) nodeCls[v] = 'current';
      else if (done[v]) nodeCls[v] = 'done';
      else if (marca[v]) nodeCls[v] = 'queued';
      if (dist[v] >= 0) badge[v] = `d=${dist[v]}`;
    }
    const edgeCls: Record<string, string> = {};
    for (const k of tree) edgeCls[k] = 'tree';
    for (const k of seen) if (!tree.has(k)) edgeCls[k] = 'seen';
    if (active) edgeCls[active] = (edgeCls[active] ?? '') + ' active';
    frames.push({
      line,
      msg,
      nodeCls,
      edgeCls,
      badge,
      aux: [
        { label: 'Fila (frente → fim)', values: [...fila], kind: 'queue', empty: 'vazia' },
        { label: 'pai[v]', values: pai.map((p, v) => `${v}:${p === null ? '–' : p}`), dim: pai.map((p, v) => (p === null && v !== s ? v : -1)).filter((x) => x >= 0) },
      ],
      ...extra,
    });
  };

  snap(1, 'Todos os vértices começam <b>não marcados</b> (cinza).');
  marca[s] = true;
  dist[s] = 0;
  snap(2, `Marcamos a origem <b>${s}</b>: ela será a <b>raiz</b> da árvore de busca em largura, com distância 0.`);
  fila.push(s);
  snap(3, `Enfileiramos ${s}. A fila guarda os vértices descobertos cujos vizinhos ainda vamos examinar.`);

  while (fila.length) {
    snap(4, `A fila não está vazia (${fila.join(', ')}), então o laço continua.`);
    const u = fila.shift()!;
    cur = u;
    snap(5, `Desenfileiramos <b>${u}</b> (o mais antigo da fila). Agora examinamos seus vizinhos em ordem crescente.`);
    const viz = g.neighbors(u);
    if (!viz.length) snap(6, `${u} não tem vizinhos.`);
    for (const v of viz) {
      const k = ekey(u, v);
      active = k;
      if (marca[v]) {
        snap([6, 7], `Vizinho <b>${v}</b> já está marcado: a aresta ${u}–${v} <b>não</b> entra na árvore (ela fecharia um ciclo).`);
        seen.add(k);
        continue;
      }
      snap([6, 7], `Vizinho <b>${v}</b> ainda não foi descoberto.`);
      marca[v] = true;
      pai[v] = u;
      dist[v] = dist[u] + 1;
      tree.add(k);
      snap([8, 9], `Marcamos ${v}, com pai[${v}] = ${u} e dist = ${dist[v]}. A aresta <b>${u}–${v}</b> entra na árvore (verde).`);
      fila.push(v);
      snap(10, `Enfileiramos ${v}. Fila: ${fila.join(', ')}.`);
    }
    active = null;
    done[u] = true;
    cur = null;
    snap(6, `Todos os vizinhos de ${u} foram examinados: ${u} está <b>concluído</b>.`);
  }

  const unreached = [...Array(n).keys()].filter((v) => !marca[v]);
  const treeEdges = tree.size;
  snap(
    11,
    `A fila esvaziou e a busca terminou. A árvore tem <b>${treeEdges + 1}</b> vértices e <b>${treeEdges}</b> arestas` +
      (unreached.length ? `. Os vértices ${unreached.join(', ')} não são alcançáveis a partir de ${s}.` : '.') +
      ' As arestas cinzas não pertencem à árvore.',
  );
  // Último passo: o mesmo resultado desenhado como árvore enraizada em s.
  const last = frames[frames.length - 1];
  frames.push({
    ...last,
    line: 11,
    msg: `<b>A árvore de busca em largura</b> desenhada a partir da raiz ${s}. Cada nível corresponde à distância até a raiz: a BFS encontra o <b>caminho mais curto</b> (em número de arestas) até cada vértice.`,
    treeView: { parent: pai, roots: [s] },
  });
  return frames;
}

export function mountBfs(root: HTMLElement) {
  return mountGraphPage(root, {
    title: 'Busca em Largura e a árvore BFS',
    intro: `
      <p>A <b>busca em largura</b> (BFS, do inglês <i>breadth-first search</i>) visita o grafo em "ondas": primeiro a origem,
      depois todos os vizinhos dela, depois os vizinhos dos vizinhos, e assim por diante. Para isso usa uma <b>fila</b>.</p>
      <p>Toda vez que um vértice é descoberto, a aresta pela qual chegamos a ele é guardada. Essas arestas formam uma
      <b>árvore</b>: a <i>árvore de busca em largura</i>. Este foi o algoritmo implementado no trabalho original de 2009
      (veja a aba <b>“C original (2009)”</b> no código abaixo).</p>`,
    weighted: false,
    legend: [
      ['n-idle', 'não descoberto'],
      ['n-queued', 'na fila'],
      ['n-current', 'sendo processado'],
      ['n-done', 'concluído'],
      ['e-tree', 'aresta da árvore'],
      ['e-active', 'aresta examinada'],
    ],
    variants: [
      {
        id: 'bfs',
        label: 'BFS',
        pseudo: bfsPseudo,
        pseudoTitle: 'Pseudocódigo (BFS)',
        code: bfsCode,
        needsStart: true,
        run: bfsFrames,
        extraTabs: [
          {
            id: 'original',
            name: 'C original (2009)',
            code: originalC,
            lang: 'c',
            note:
              'Código entregue no trabalho de Algoritmos e Teoria dos Grafos (BCC/UFPR, prof. André Guedes), como plugin do programa <i>Grafo</i>. ' +
              'Ele usa a matriz de adjacência <code>G-&gt;edge</code> e chama <code>AddStep()</code> a cada passo para que o programa mostre a animação, ' +
              'a mesma ideia do botão ▶| desta página. <a href="#/original">Ver o trabalho completo →</a>',
          },
        ],
      },
    ],
    theory: `
      <h2>Para entender</h2>
      <div class="cards">
        <div class="card"><h3>Por que uma fila?</h3><p>A fila é <i>FIFO</i> (primeiro a entrar, primeiro a sair). Assim, todos os vértices à
          distância <i>k</i> são processados antes de qualquer vértice à distância <i>k+1</i>.</p></div>
        <div class="card"><h3>Por que o resultado é uma árvore?</h3><p>Cada vértice é descoberto <b>uma única vez</b> e recebe um único pai.
          Com <i>n</i> vértices alcançados temos <i>n−1</i> arestas e nenhum ciclo: exatamente a definição de árvore.</p></div>
        <div class="card"><h3>Caminhos mais curtos</h3><p>Em grafos sem peso, o caminho da raiz até <i>v</i> na árvore BFS é um caminho
          mínimo. Basta seguir <code>pai[v]</code> até chegar à raiz.</p></div>
        <div class="card"><h3>Complexidade</h3><p>Com listas de adjacência: <b>O(V + E)</b>. Com matriz de adjacência, como no trabalho original:
          <b>O(V²)</b>, porque cada linha da matriz é percorrida inteira.</p></div>
      </div>`,
  });
}
