// Página do algoritmo de Dijkstra: caminhos mínimos em grafos com pesos.

import { dijkstraCode, dijkstraPseudo } from '../code/dijkstra';
import { GraphModel, ekey } from '../core/graph';
import { GFrame, mountGraphPage } from './graphpage';

const show = (d: number) => (d === Infinity ? '∞' : String(d));

/**
 * Gera os passos de Dijkstra a partir de s. A fila de prioridade é mostrada
 * como a lista dos vértices abertos com distância finita, em ordem de dist.
 */
export function dijkstraFrames(g: GraphModel, s: number): GFrame[] {
  const n = g.size;
  const frames: GFrame[] = [];
  const dist: number[] = Array(n).fill(Infinity);
  const pai: (number | null)[] = Array(n).fill(null);
  const fechado = Array(n).fill(false);
  let cur: number | null = null;
  let active: string | null = null;
  let improved: number | null = null;

  const snap = (line: number | number[], msg: string) => {
    const nodeCls: Record<number, string> = {};
    const badge: Record<number, string> = {};
    for (let v = 0; v < n; v++) {
      if (v === cur) nodeCls[v] = 'current';
      else if (fechado[v]) nodeCls[v] = 'done';
      else if (dist[v] < Infinity) nodeCls[v] = 'queued';
      badge[v] = `d=${show(dist[v])}`;
    }
    const edgeCls: Record<string, string> = {};
    pai.forEach((p, v) => { if (p !== null) edgeCls[ekey(p, v)] = 'tree'; });
    if (active) edgeCls[active] = (edgeCls[active] ?? '') + ' active';
    const fila = [...Array(n).keys()]
      .filter((v) => !fechado[v] && v !== cur && dist[v] < Infinity)
      .sort((a, b) => dist[a] - dist[b] || a - b);
    frames.push({
      line, msg, nodeCls, edgeCls, badge,
      aux: [
        { label: 'Fila de prioridade (menor dist primeiro)', values: fila.map((v) => `${v} (${dist[v]})`), kind: 'list', empty: 'vazia', hi: fila.length ? [0] : [] },
        { label: 'dist[v]', values: dist.map((d, v) => `${v}:${show(d)}`), hi: improved !== null ? [improved] : [], dim: dist.map((d, v) => (d === Infinity ? v : -1)).filter((x) => x >= 0) },
        { label: 'pai[v]', values: pai.map((p, v) => `${v}:${p === null ? '–' : p}`) },
      ],
    });
  };

  snap(1, 'Todas as distâncias começam em <b>∞</b>: ainda não conhecemos nenhum caminho.');
  dist[s] = 0;
  snap(2, `A origem <b>${s}</b> está à distância 0 de si mesma.`);
  snap(3, 'A fila de prioridade devolve sempre o vértice aberto com a <b>menor distância</b> conhecida.');

  for (;;) {
    let u = -1;
    for (let v = 0; v < n; v++) if (!fechado[v] && dist[v] < Infinity && (u < 0 || dist[v] < dist[u])) u = v;
    if (u < 0) break;
    snap(4, 'A fila não está vazia, então o laço continua.');
    cur = u;
    snap(5, `Extraímos <b>${u}</b>, com dist = ${dist[u]}. Como os pesos são não negativos, nenhum caminho por outro vértice aberto pode
      ser mais curto: a distância de ${u} agora é <b>definitiva</b>.`);
    const viz = g.neighbors(u);
    if (!viz.length) snap(6, `${u} não tem vizinhos.`);
    for (const v of viz) {
      const w = g.weight(u, v);
      active = ekey(u, v);
      if (fechado[v]) {
        snap(6, `${v} já está fechado (distância definitiva). Nada a fazer com a aresta ${u}–${v}.`);
        continue;
      }
      const cand = dist[u] + w;
      if (cand < dist[v]) {
        const old = dist[v];
        snap(7, `Relaxamento de ${u}–${v}: dist[${u}] + ${w} = <b>${cand}</b> &lt; ${show(old)} = dist[${v}]. Achamos um caminho melhor.`);
        dist[v] = cand;
        pai[v] = u;
        improved = v;
        snap(8, `dist[${v}] ← ${cand} e pai[${v}] ← ${u}. A aresta verde que chega a ${v} passa a ser ${u}–${v}.`);
        improved = null;
      } else {
        snap(7, `Relaxamento de ${u}–${v}: dist[${u}] + ${w} = ${cand}, que não é menor que dist[${v}] = ${dist[v]}. Mantemos o caminho atual.`);
      }
    }
    active = null;
    fechado[u] = true;
    cur = null;
    snap(4, `Todos os vizinhos de ${u} foram examinados: ${u} está <b>fechado</b>.`);
  }

  const unreached = [...Array(n).keys()].filter((v) => dist[v] === Infinity);
  snap(
    9,
    'A fila esvaziou: todas as distâncias são definitivas. As arestas verdes formam a <b>árvore de caminhos mínimos</b>' +
      (unreached.length ? `. Os vértices ${unreached.join(', ')} não são alcançáveis a partir de ${s} (dist = ∞).` : '.'),
  );
  // Exemplo de caminho: até o vértice alcançável mais distante.
  let far = s;
  for (let v = 0; v < n; v++) if (dist[v] < Infinity && dist[v] > dist[far]) far = v;
  const path: number[] = [];
  for (let x: number | null = far; x !== null; x = pai[x]) path.unshift(x);
  const last = frames[frames.length - 1];
  frames.push({
    ...last,
    line: 9,
    msg: `<b>A árvore de caminhos mínimos</b> com raiz ${s}. Para achar o caminho até um vértice basta seguir pai[] de volta até a raiz.
      Por exemplo, o vértice mais distante é ${far}: ${path.join(' → ')}, com custo <b>${dist[far]}</b>.
      Compare com a árvore BFS, que minimiza o número de arestas e ignora os pesos.`,
    treeView: { parent: pai, roots: [s] },
  });
  return frames;
}

export function mountDijkstra(root: HTMLElement) {
  return mountGraphPage(root, {
    title: 'Caminhos mínimos: algoritmo de Dijkstra',
    intro: `
      <p>Em um grafo com <b>pesos</b> nas arestas, o comprimento de um caminho é a soma dos pesos. O <b>algoritmo de Dijkstra</b>
      encontra, a partir de uma origem, o caminho de menor custo até cada vértice, desde que nenhum peso seja negativo.</p>
      <p>Ele mantém uma estimativa <code>dist[v]</code> para cada vértice e, a cada passo, <b>fecha</b> o vértice aberto de menor
      estimativa e tenta melhorar (<i>relaxar</i>) as estimativas dos vizinhos. É como a busca em largura, mas a fila comum vira
      uma <b>fila de prioridade</b>.</p>`,
    weighted: true,
    legend: [
      ['n-idle', 'dist = ∞'],
      ['n-queued', 'aberto (na fila)'],
      ['n-current', 'sendo fechado'],
      ['n-done', 'fechado (definitivo)'],
      ['e-tree', 'aresta para pai[v]'],
      ['e-active', 'aresta relaxada'],
    ],
    variants: [
      { id: 'dijkstra', label: 'Dijkstra', pseudo: dijkstraPseudo, pseudoTitle: 'Pseudocódigo (Dijkstra)', code: dijkstraCode, needsStart: true, run: dijkstraFrames },
    ],
    theory: `
      <h2>Para entender</h2>
      <div class="cards">
        <div class="card"><h3>Relaxamento</h3><p>Se ir até <i>u</i> e depois usar a aresta <i>u–v</i> custa menos que o melhor caminho
          conhecido até <i>v</i>, trocamos o caminho de <i>v</i>. Toda a lógica do algoritmo é aplicar essa regra na ordem certa.</p></div>
        <div class="card"><h3>Por que é guloso e correto?</h3><p>Quando <i>u</i> sai da fila, qualquer outro caminho até ele teria de passar por
          um vértice aberto com distância maior ou igual. Sem pesos negativos, esse desvio nunca fica mais barato.</p></div>
        <div class="card"><h3>Pesos negativos</h3><p>Com uma aresta negativa a garantia acima falha. Nesse caso usa-se <b>Bellman-Ford</b>,
          que também detecta ciclos de custo negativo.</p></div>
        <div class="card"><h3>Complexidade</h3><p>Com matriz e busca linear pelo mínimo (versão em C): <b>O(V²)</b>. Com heap binário
          (C++, Java, Python): <b>O((V + E) log V)</b>, melhor para grafos esparsos.</p></div>
      </div>`,
  });
}
