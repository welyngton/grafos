// Página da árvore AVL: inserção com rotações animadas.

import { avlCode, avlPseudo } from '../code/avl';
import { BNode, balance, clone, fixHeight, newNode, realHeight } from '../core/bintree';
import { button, parseInts, randomDistinct } from '../core/ui';
import { TFrame, keyControls, mountTreePage } from './treepage';

/** Fator de balanceamento de cada nó, exibido acima dele. */
function bfBadges(r: BNode | null, out: Record<number, string> = {}) {
  if (!r) return out;
  const b = balance(r);
  out[r.id] = b > 0 ? `+${b}` : String(b);
  bfBadges(r.left, out);
  bfBadges(r.right, out);
  return out;
}

function rotR(y: BNode): BNode {
  const x = y.left!;
  y.left = x.right;
  x.right = y;
  fixHeight(y);
  fixHeight(x);
  return x;
}
function rotL(x: BNode): BNode {
  const y = x.right!;
  x.right = y.left;
  y.left = x;
  fixHeight(x);
  fixHeight(y);
  return y;
}

/**
 * Inserção iterativa: desce guardando o caminho, insere a folha e depois sobe
 * atualizando alturas e rotacionando quando |fb| > 1. Como os ponteiros são
 * corrigidos na hora, cada passo pode ser fotografado com a árvore inteira.
 */
export function avlInsertFrames(root0: BNode | null, x: number, quiet = false): { frames: TFrame[]; root: BNode | null } {
  let root = clone(root0);
  const F: TFrame[] = [];
  const snap = (line: number | number[], msg: string, cls: Record<number, string> = {}, ghost?: { at?: number; side?: 'left' | 'right' }) => {
    if (quiet) return;
    F.push({
      tree: clone(root), line, msg, pseudo: 'insert',
      opts: { cls, badge: bfBadges(root), ghost: ghost ? { key: x, ...ghost } : undefined },
      aux: [{ label: 'Altura da árvore', values: [realHeight(root)] }],
    });
  };

  if (!root) {
    root = newNode(x);
    snap(1, `Árvore vazia: ${x} vira a raiz.`, { [root.id]: 'new' });
    return { frames: F, root };
  }
  const path: BNode[] = [];
  let n: BNode | null = root;
  while (n) {
    if (x === n.key) {
      snap(3, `${x} já está na árvore.`, { [n.id]: 'found' });
      return { frames: F, root };
    }
    const left: boolean = x < n.key;
    snap(left ? 2 : 3, `${x} ${left ? '&lt;' : '&gt;'} ${n.key}: desce à ${left ? 'esquerda' : 'direita'}.`, { [n.id]: 'current' }, { at: n.id, side: left ? 'left' : 'right' });
    path.push(n);
    n = left ? n.left : n.right;
  }
  const leaf = newNode(x);
  const par = path[path.length - 1];
  if (x < par.key) par.left = leaf; else par.right = leaf;
  snap(1, `Inserimos ${x} como folha, igual numa ABB comum. Agora voltamos pelo caminho conferindo o balanceamento.`, { [leaf.id]: 'new' });

  for (let i = path.length - 1; i >= 0; i--) {
    const node = path[i];
    fixHeight(node);
    const b = balance(node);
    const relink = (sub: BNode) => {
      if (i === 0) root = sub;
      else if (path[i - 1].left === node) path[i - 1].left = sub;
      else path[i - 1].right = sub;
    };
    if (Math.abs(b) <= 1) {
      snap([4, 5], `Nó ${node.key}: fator de balanceamento ${b > 0 ? '+' : ''}${b}. Está equilibrado (−1, 0 ou +1).`, { [node.id]: 'current' });
      continue;
    }
    snap(5, `Nó <b>${node.key}</b>: fator ${b > 0 ? '+' : ''}${b}. <b>Desbalanceado!</b> É preciso rotacionar.`, { [node.id]: 'remove' });
    if (b > 1 && x < node.left!.key) {
      snap(6, `Caso <b>esquerda-esquerda</b>: uma rotação simples à direita em ${node.key}.`, { [node.id]: 'remove', [node.left!.id]: 'found' });
      relink(rotR(node));
      snap(6, `Rotação à direita feita: ${node.key} desceu e seu filho esquerdo subiu.`, { [node.id]: 'new' });
    } else if (b < -1 && x > node.right!.key) {
      snap(7, `Caso <b>direita-direita</b>: uma rotação simples à esquerda em ${node.key}.`, { [node.id]: 'remove', [node.right!.id]: 'found' });
      relink(rotL(node));
      snap(7, `Rotação à esquerda feita: ${node.key} desceu e seu filho direito subiu.`, { [node.id]: 'new' });
    } else if (b > 1) {
      const l = node.left!;
      snap(8, `Caso <b>esquerda-direita</b>: primeiro rotação à esquerda em ${l.key}...`, { [node.id]: 'remove', [l.id]: 'found' });
      node.left = rotL(l);
      snap(8, `...o caso virou esquerda-esquerda. Agora rotação à direita em ${node.key}.`, { [node.id]: 'remove' });
      relink(rotR(node));
      snap(8, 'Rotação dupla concluída.', { [node.id]: 'new' });
    } else {
      const r = node.right!;
      snap(9, `Caso <b>direita-esquerda</b>: primeiro rotação à direita em ${r.key}...`, { [node.id]: 'remove', [r.id]: 'found' });
      node.right = rotR(r);
      snap(9, `...o caso virou direita-direita. Agora rotação à esquerda em ${node.key}.`, { [node.id]: 'remove' });
      relink(rotL(node));
      snap(9, 'Rotação dupla concluída.', { [node.id]: 'new' });
    }
    // Na inserção, uma rotação basta: a subárvore volta à altura anterior.
    for (let j = i - 1; j >= 0; j--) fixHeight(path[j]);
    break;
  }
  snap(10, `Pronto: todos os fatores estão entre −1 e +1. Altura da árvore: ${realHeight(root)}.`);
  return { frames: F, root };
}

function buildAvl(keys: number[]): BNode | null {
  let r: BNode | null = null;
  for (const k of keys) r = avlInsertFrames(r, k, true).root;
  return r;
}

export function mountAvl(root: HTMLElement) {
  return mountTreePage(root, {
    title: 'Árvore AVL',
    intro: `
      <p>A <b>AVL</b> (Adelson-Velsky e Landis, 1962) é uma ABB que se mantém <b>balanceada</b>: em todo nó, as alturas das
      subárvores esquerda e direita diferem no máximo em 1. Esse número, <i>altura(esq) − altura(dir)</i>, é o <b>fator de
      balanceamento</b>, mostrado acima de cada nó.</p>
      <p>Quando uma inserção quebra a regra, a árvore se corrige com <b>rotações</b>. Assim a altura fica sempre O(log n).</p>`,
    legend: [
      ['n-current', 'conferindo'],
      ['n-remove', 'desbalanceado'],
      ['n-found', 'pivô da rotação'],
      ['n-new', 'inserido / rotacionado'],
    ],
    code: avlCode,
    pseudo: { insert: avlPseudo },
    pseudoTitles: { insert: 'Pseudocódigo (inserção AVL)' },
    initial: () => buildAvl([40, 20, 60, 10, 30, 50]),
    decorate: (t) => ({ badge: bfBadges(t) }),
    initialMsg: 'Insira valores e observe os fatores de balanceamento. Tente 55 (rotação dupla) ou 5 e depois 1 (rotação simples).',
    hint: 'Experimente “Sequência crescente”: numa ABB comum ela viraria uma lista; aqui as rotações mantêm a árvore baixa.',
    controls: (api) => {
      keyControls(api.toolbar, [{ label: 'Inserir', run: (x) => api.play(avlInsertFrames(api.tree(), x).frames), primary: true }]);
      const g = document.createElement('div');
      g.className = 'group';
      const seq = document.createElement('input');
      seq.placeholder = 'sequência: 10 20 30';
      seq.className = 'seq';
      seq.setAttribute('aria-label', 'Sequência de valores');
      g.appendChild(seq);
      button(g, 'Montar', () => {
        const ks = parseInts(seq.value);
        if (ks.length) api.set(buildAvl(ks), `AVL montada inserindo ${ks.join(', ')}.`);
      });
      button(g, 'Sequência crescente', () => {
        api.set(buildAvl([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), 'Inserimos 1, 2, 3, …, 15 em ordem. Uma ABB comum teria altura 15; a AVL tem altura 4.');
      });
      button(g, 'Aleatória', () => {
        const ks = randomDistinct(10);
        api.set(buildAvl(ks), `AVL com ${ks.join(', ')}.`);
      });
      button(g, 'Limpar', () => api.set(null, 'Árvore vazia.'));
      api.toolbar.appendChild(g);
    },
    theory: `
      <h2>Para entender</h2>
      <div class="cards">
        <div class="card"><h3>Os quatro casos</h3><p><b>EE</b> e <b>DD</b>: o novo nó entrou "por fora", uma rotação simples resolve.
          <b>ED</b> e <b>DE</b>: entrou "por dentro", são necessárias duas rotações.</p></div>
        <div class="card"><h3>Rotação preserva a ordem</h3><p>Uma rotação só troca quem é pai de quem; a ordem em-ordem das chaves continua a mesma,
          então a árvore continua sendo uma ABB.</p></div>
        <div class="card"><h3>Altura garantida</h3><p>Uma AVL com n nós tem altura menor que 1,44·log₂(n+2). Busca, inserção e remoção custam <b>O(log n)</b>.</p></div>
        <div class="card"><h3>Outras árvores balanceadas</h3><p>Rubro-negras (usadas em <code>std::map</code> e <code>TreeMap</code>), árvores B
          (bancos de dados e sistemas de arquivos), splay e treaps.</p></div>
      </div>`,
  });
}
