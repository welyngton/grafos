// Página da busca em profundidade e da árvore DFS.

import { dfsCode, dfsPseudo } from '../code/dfs';
import { GraphModel, ekey } from '../core/graph';
import { GFrame, mountGraphPage } from './graphpage';

export function dfsFrames(g: GraphModel, s: number): GFrame[] {
  const n = g.size;
  const frames: GFrame[] = [];
  const marca = Array(n).fill(false);
  const done = Array(n).fill(false);
  const d: number[] = Array(n).fill(0);
  const f: number[] = Array(n).fill(0);
  const pai: (number | null)[] = Array(n).fill(null);
  const pilha: number[] = []; // pilha de chamadas recursivas
  const tree = new Set<string>();
  const seen = new Set<string>();
  let active: string | null = null;
  let tempo = 0;

  const snap = (line: number | number[], msg: string) => {
    const nodeCls: Record<number, string> = {};
    const badge: Record<number, string> = {};
    const top = pilha[pilha.length - 1];
    for (let v = 0; v < n; v++) {
      if (v === top) nodeCls[v] = 'current';
      else if (done[v]) nodeCls[v] = 'done';
      else if (marca[v]) nodeCls[v] = 'queued';
      if (marca[v]) badge[v] = done[v] ? `${d[v]}/${f[v]}` : `${d[v]}/–`;
    }
    const edgeCls: Record<string, string> = {};
    for (const k of seen) edgeCls[k] = 'seen';
    for (const k of tree) edgeCls[k] = 'tree';
    if (active) edgeCls[active] = (edgeCls[active] ?? '') + ' active';
    frames.push({
      line,
      msg,
      nodeCls,
      edgeCls,
      badge,
      aux: [
        { label: 'Pilha de chamadas (base → topo)', values: pilha.map((v) => `VISITA(${v})`), kind: 'stack', empty: 'vazia', hi: pilha.length ? [pilha.length - 1] : [] },
        { label: 'tempo', values: [tempo] },
      ],
    });
  };

  const visita = (u: number) => {
    pilha.push(u);
    marca[u] = true;
    d[u] = ++tempo;
    snap(5, `VISITA(${u}): marcamos ${u} e registramos o tempo de descoberta <b>d[${u}] = ${d[u]}</b>.`);
    for (const v of g.neighbors(u)) {
      const k = ekey(u, v);
      active = k;
      if (marca[v]) {
        if (!tree.has(k)) seen.add(k);
        snap([6, 7], `Vizinho ${v} já foi descoberto: a aresta ${u}–${v} não entra na árvore.`);
        continue;
      }
      pai[v] = u;
      tree.add(k);
      snap([6, 7, 8], `Vizinho <b>${v}</b> não foi descoberto: pai[${v}] = ${u} e a aresta ${u}–${v} entra na árvore. Descemos o máximo possível antes de voltar.`);
      active = null;
      snap(9, `Chamada recursiva VISITA(${v}).`);
      visita(v);
      active = k;
      snap(6, `De volta a VISITA(${u}) depois de terminar ${v}. Continuamos com os próximos vizinhos de ${u}.`);
    }
    active = null;
    f[u] = ++tempo;
    done[u] = true;
    snap(10, `Todos os vizinhos de ${u} foram vistos: tempo de término <b>f[${u}] = ${f[u]}</b>. A chamada retorna (desempilha).`);
    pilha.pop();
  };

  snap(1, 'Todos os vértices começam não marcados.');
  snap(2, 'O relógio começa em 0. Cada descoberta e cada término avança o tempo em 1.');
  snap(3, `Chamamos VISITA(${s}). O vértice ${s} será a raiz da árvore.`);
  visita(s);
  const last = frames[frames.length - 1];
  frames.push({ ...last, line: undefined, msg: 'A busca terminou. As marcas <b>d/f</b> em cada vértice são os tempos de descoberta e término.' });
  frames.push({
    ...last,
    line: undefined,
    msg: `<b>A árvore de busca em profundidade</b> com raiz ${s}. Compare com a árvore BFS do mesmo grafo: a DFS gera árvores mais "fundas" e estreitas.`,
    treeView: { parent: pai, roots: [s] },
  });
  return frames;
}

export function mountDfs(root: HTMLElement) {
  return mountGraphPage(root, {
    title: 'Busca em Profundidade e a árvore DFS',
    intro: `
      <p>A <b>busca em profundidade</b> (DFS, <i>depth-first search</i>) segue um caminho o mais longe possível e só volta
      (<i>backtracking</i>) quando não há mais vizinhos novos. Em vez de fila, usa uma <b>pilha</b>, que aqui é a própria pilha de
      chamadas recursivas.</p>
      <p>As arestas usadas para descobrir vértices formam a <b>árvore de busca em profundidade</b>.</p>`,
    weighted: false,
    legend: [
      ['n-idle', 'não descoberto'],
      ['n-queued', 'na pilha (aberto)'],
      ['n-current', 'topo da pilha'],
      ['n-done', 'terminado'],
      ['e-tree', 'aresta da árvore'],
      ['e-active', 'aresta examinada'],
    ],
    variants: [
      { id: 'dfs', label: 'DFS', pseudo: dfsPseudo, pseudoTitle: 'Pseudocódigo (DFS)', code: dfsCode, needsStart: true, run: dfsFrames },
    ],
    theory: `
      <h2>Para entender</h2>
      <div class="cards">
        <div class="card"><h3>BFS × DFS</h3><p>A única diferença estrutural é a estrutura auxiliar: <b>fila</b> na BFS, <b>pilha</b> na DFS.
          Essa troca muda completamente o formato da árvore gerada.</p></div>
        <div class="card"><h3>Tempos d/f</h3><p>Os intervalos [d, f] de dois vértices são disjuntos ou um contém o outro (teorema dos
          parênteses). <i>v</i> é descendente de <i>u</i> na árvore se e só se d[u] &lt; d[v] &lt; f[v] &lt; f[u].</p></div>
        <div class="card"><h3>Aplicações</h3><p>Detecção de ciclos, ordenação topológica, componentes fortemente conexas, pontes e
          vértices de corte, labirintos.</p></div>
        <div class="card"><h3>Complexidade</h3><p><b>O(V + E)</b> com listas de adjacência, igual à BFS.</p></div>
      </div>`,
  });
}
