// Estrutura comum das páginas de algoritmos em grafos (BFS, DFS, Dijkstra e AGM):
// editor de grafo + escolha do vértice inicial + reprodutor de passos.

import { EDIT_HINT, GraphEditor, GraphModel, exampleGraph, graphScene, rootedLayout } from '../core/graph';
import { Frame, Player } from '../core/player';
import { SceneRenderer } from '../core/scene';
import { AuxItem, CodeSet, ExtraTab, algoPage, button, codePanel, legend, renderAux } from '../core/ui';

export interface GFrame extends Frame {
  nodeCls: Record<number, string>;
  edgeCls: Record<string, string>;
  badge?: Record<number, string>;
  aux: AuxItem[];
  /** Quando presente, o grafo é redesenhado como árvore enraizada. */
  treeView?: { parent: (number | null)[]; roots: number[] };
}

export interface Variant {
  id: string;
  label: string;
  pseudo: string[];
  pseudoTitle: string;
  code: CodeSet;
  extraTabs?: ExtraTab[];
  needsStart: boolean;
  run: (g: GraphModel, start: number) => GFrame[];
}

export interface GraphPageOpts {
  title: string;
  intro: string;
  weighted: boolean;
  variants: Variant[];
  legend: [string, string][];
  theory: string;
}

export function mountGraphPage(root: HTMLElement, o: GraphPageOpts): () => void {
  const p = algoPage(root, o.title, o.intro);
  const renderer = new SceneRenderer(p.stage);
  let variant = o.variants[0];
  let frame: GFrame | null = null;

  // Controles: algoritmo (se houver mais de um), vértice inicial, executar.
  const runGroup = document.createElement('div');
  runGroup.className = 'group';
  let variantSel: HTMLSelectElement | null = null;
  if (o.variants.length > 1) {
    runGroup.insertAdjacentHTML('beforeend', '<label class="group-label">Algoritmo: <select class="variant"></select></label>');
    variantSel = runGroup.querySelector('select.variant')!;
    for (const v of o.variants) variantSel.add(new Option(v.label, v.id));
  }
  runGroup.insertAdjacentHTML('beforeend', '<label class="group-label start-label">Início: <select class="start"></select></label>');
  const startSel = runGroup.querySelector<HTMLSelectElement>('select.start')!;
  const startLabel = runGroup.querySelector<HTMLElement>('.start-label')!;
  button(runGroup, '▶ Executar', () => run(), 'primary');
  p.toolbar.appendChild(runGroup);

  const editor = new GraphEditor(exampleGraph(), renderer, p.toolbar, () => draw(false), () => reset(), o.weighted);
  p.hint.innerHTML = EDIT_HINT + (o.weighted ? ' · clique no peso para aumentá-lo (<kbd>Shift</kbd>+clique diminui)' : '');
  legend(p.legend, o.legend);
  p.theory.innerHTML = o.theory;

  const player = new Player<GFrame>(p.player, (f, _i, animate) => {
    frame = f;
    draw(animate);
    p.msg.innerHTML = f.msg;
    p.pseudo.highlight(f.line);
    renderAux(p.aux, f.aux);
  });

  function draw(animate: boolean) {
    const g = editor.g;
    const f = frame;
    let positions: Record<number, { x: number; y: number }> | undefined;
    let directedTree: Record<string, [number, number]> | undefined;
    let hide: ((k: string) => boolean) | undefined;
    if (f?.treeView) {
      positions = rootedLayout(g.size, f.treeView.parent, f.treeView.roots);
      directedTree = {};
      const keep = new Set<string>();
      f.treeView.parent.forEach((par, v) => {
        if (par !== null && par >= 0) {
          const k = par < v ? `${par}-${v}` : `${v}-${par}`;
          keep.add(k);
          directedTree![k] = [par, v];
        }
      });
      hide = (k) => !keep.has(k);
    }
    renderer.render(
      graphScene(g, {
        nodeCls: f?.nodeCls,
        edgeCls: f?.edgeCls,
        badge: f?.badge,
        weighted: o.weighted,
        positions,
        directedTree,
        hideEdges: hide,
        selected: editor.selected,
      }),
      animate,
    );
  }

  function setVariant(v: Variant) {
    variant = v;
    p.pseudoTitle.textContent = v.pseudoTitle;
    p.pseudo.set(v.pseudo);
    p.code.innerHTML = '';
    codePanel(p.code, v.code, v.extraTabs);
    startLabel.style.display = v.needsStart ? '' : 'none';
    reset();
  }

  function refreshStart() {
    const prev = Number(startSel.value) || 0;
    startSel.innerHTML = '';
    for (let i = 0; i < editor.g.size; i++) startSel.add(new Option(String(i), String(i)));
    startSel.value = String(Math.min(prev, Math.max(0, editor.g.size - 1)));
  }

  /** Volta ao modo de edição: grafo sem marcações. */
  function reset() {
    refreshStart();
    const idle: GFrame = {
      msg: editor.g.size
        ? 'Monte ou altere o grafo e clique em <b>▶ Executar</b> para ver o algoritmo passo a passo.'
        : 'O grafo está vazio. Clique no espaço vazio para criar vértices ou escolha um grafo pronto.',
      nodeCls: {},
      edgeCls: {},
      aux: [],
    };
    player.load([idle], false);
  }

  function run() {
    if (!editor.g.size) {
      // Mesma verificação do trabalho original: "O Grafo acima esta vazio!"
      p.msg.innerHTML = '<b>O grafo está vazio!</b> Crie alguns vértices primeiro.';
      return;
    }
    editor.selected = null;
    player.load(variant.run(editor.g, Number(startSel.value) || 0), true);
  }

  variantSel?.addEventListener('change', () => setVariant(o.variants.find((v) => v.id === variantSel!.value)!));
  startSel.addEventListener('change', () => reset());
  setVariant(variant);

  return () => player.destroy();
}
