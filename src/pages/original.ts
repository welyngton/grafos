// Página do trabalho original de 2009: créditos, contexto, README e o
// código em C do plugin de Busca em Largura, com uma explicação por trechos.

import originalC from '../../trabalho-original/BuscaLargura_rarot05_rivfo05_wepra05.c?raw';
import readme from '../../trabalho-original/README?raw';
import makefile from '../../trabalho-original/Makefile?raw';
import { esc, highlight } from '../core/ui';
import { CREDITS_HTML } from './credits';

const REPO = 'https://github.com/welyngton/arvores/tree/main/trabalho-original';

export function mountOriginal(root: HTMLElement) {
  root.innerHTML = `
    <header class="page-head">
      <h1>Trabalho original (2009)</h1>
      <div class="intro">
        <p>Este aplicativo partiu de um trabalho da disciplina <b>Algoritmos e Teoria dos Grafos</b> do curso de
        Bacharelado em Ciência da Computação da UFPR: um <b>plugin de Busca em Largura</b> para o programa <i>Grafo</i>,
        um editor de grafos em C/GTK usado nas aulas, que executava algoritmos passo a passo.</p>
      </div>
    </header>

    ${CREDITS_HTML}

    <section>
      <h2>Como o plugin funcionava</h2>
      <div class="cards">
        <div class="card"><h3>Plugin dinâmico</h3><p>O código era compilado como biblioteca compartilhada (<code>.so</code>). A função
          <code>pgin_info()</code> dizia ao programa o nome do plugin e o tipo <code>PGIN_STEP_ALG</code> (algoritmo passo a passo).</p></div>
        <div class="card"><h3>Matriz de adjacência</h3><p>O grafo vinha na estrutura <code>Graph</code>: <code>G-&gt;size</code> vértices e a matriz
          <code>G-&gt;edge[u][v]</code>, diferente de zero quando há aresta entre <i>u</i> e <i>v</i>.</p></div>
        <div class="card"><h3>Passos da animação</h3><p>A cada vértice marcado ou aresta escolhida, o plugin chamava <code>AddStep()</code>,
          que guardava uma cópia do grafo. O programa então exibia os passos com botões de avançar e voltar, como o reprodutor deste site.</p></div>
        <div class="card"><h3>Arestas especiais</h3><p>As arestas da árvore BFS eram inseridas na lista <code>arc_edges</code> e destacadas no
          desenho. É exatamente a árvore verde que aparece na página <a href="#/bfs">Busca em Largura</a>.</p></div>
      </div>
    </section>

    <section>
      <h2>O código, trecho a trecho</h2>
      <ol class="walkthrough">
        <li><b>Linhas 13 a 29, <code>pgin_info</code>:</b> devolve um vetor de descritores terminado por zeros. O nome do plugin precisa ser igual
          ao nome do arquivo e da função principal.</li>
        <li><b>Linhas 43 a 49, grafo vazio:</b> se <code>G-&gt;size == 0</code>, escreve “O Grafo acima esta vazio!” na barra de status e
          devolve −1. Este site mantém a mesma mensagem ao executar com o grafo vazio.</li>
        <li><b>Linhas 50 a 66, início:</b> a busca começa sempre no vértice 0. Ele é enfileirado (<code>fila[0] = 0</code>) e marcado
          (<code>G-&gt;vertex[0].mark = 1</code>).</li>
        <li><b>Linhas 72 a 75, procura um vizinho novo:</b> percorre a linha <code>fila[0]</code> da matriz até achar <i>j</i> adjacente e não marcado.</li>
        <li><b>Linhas 77 a 111, descobre o vizinho:</b> guarda a aresta <code>(fila[0], j)</code> como aresta especial (da árvore), enfileira e marca
          <i>j</i>, e registra um passo da animação. Como só um vizinho é tratado por volta do laço, cada aresta da árvore vira um passo separado.</li>
        <li><b>Linhas 112 a 124, desenfileira:</b> quando a frente da fila não tem mais vizinhos novos, desloca todos os elementos uma posição
          para a esquerda (<code>fila[k] = fila[k+1]</code>) e decrementa <code>tam_fila</code>. O laço termina quando a fila fica vazia
          (<code>tam_fila == -1</code>).</li>
        <li><b>Depuração:</b> compilando com <code>-DNDEBUG</code> (veja o Makefile), os blocos <code>#ifdef NDEBUG</code> imprimem a fila a cada
          passo no terminal.</li>
      </ol>
      <p class="muted">Observações de hoje: o deslocamento da fila custa O(n) por remoção (um índice de início resolveria), a busca alcança apenas
        o componente do vértice 0 e a fila tem limite fixo de 100 vértices (<code>MAXTAM</code>). As versões modernas na página da BFS tratam esses pontos.</p>
    </section>

    <section class="code-section">
      <h2>BuscaLargura_rarot05_rivfo05_wepra05.c</h2>
      <div class="code-panel">
        <div class="tabs"><a class="btn" href="${REPO}/BuscaLargura_rarot05_rivfo05_wepra05.c" target="_blank" rel="noopener">Abrir no GitHub ↗</a>
        <button class="btn copy-orig">Copiar código</button></div>
        <pre class="numbered"><code class="hljs language-c">${numbered(highlight(originalC.trimEnd(), 'c'))}</code></pre>
      </div>
    </section>

    <section class="code-section two-col">
      <div>
        <h2>README</h2>
        <pre class="plain">${esc(readme.trim())}</pre>
      </div>
      <div>
        <h2>Makefile</h2>
        <pre class="plain">${esc(makefile.trim())}</pre>
        <p class="muted">O arquivo <code>.so</code> compilado e o executável do programa Grafo não foram incluídos; o programa Grafo é de outros
          autores (GPL) e dependia de GTK 2.</p>
      </div>
    </section>
  `;
  root.querySelector('.copy-orig')?.addEventListener('click', async (e) => {
    const b = e.currentTarget as HTMLButtonElement;
    try { await navigator.clipboard.writeText(originalC); b.textContent = 'Copiado!'; }
    catch { b.textContent = 'Não foi possível copiar'; }
    setTimeout(() => (b.textContent = 'Copiar código'), 1500);
  });
}

/** Envolve cada linha do HTML destacado num span numerado (via CSS). */
function numbered(html: string): string {
  // O highlight.js pode abrir um <span> numa linha e fechá-lo em outra
  // (comentários de várias linhas). Reabrimos os spans pendentes a cada linha.
  const out: string[] = [];
  let open: string[] = [];
  for (const line of html.split('\n')) {
    let l = open.join('') + line;
    const tags = line.match(/<span[^>]*>|<\/span>/g) ?? [];
    for (const t of tags) {
      if (t.startsWith('</')) open.pop();
      else open.push(t);
    }
    l += '</span>'.repeat(open.length);
    out.push(`<span class="line">${l}</span>`);
  }
  open = [];
  return out.join('\n');
}
