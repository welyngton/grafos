// Página "Sobre": objetivo do aplicativo, créditos e tecnologia.

import { CREDITS_HTML } from './credits';

export function mountAbout(root: HTMLElement) {
  root.innerHTML = `
    <header class="page-head">
      <h1>Sobre</h1>
      <div class="intro">
        <p><b>Grafos</b> é um aplicativo educacional que roda inteiramente no navegador, sem servidor, para ensinar e demonstrar
        teoria dos grafos e seus algoritmos. Ele revisita o trabalho de graduação de 2009 sobre Busca em Largura e amplia o tema para
        outros algoritmos clássicos em grafos: busca em profundidade, caminhos mínimos e árvore geradora mínima.</p>
      </div>
    </header>

    ${CREDITS_HTML}

    <section>
      <h2>O código original</h2>
      <p>O plugin em C de 2009 está preservado na pasta <code>trabalho-original/</code> do repositório e pode ser lido, com explicação
      trecho a trecho, na página <a href="#/original">Trabalho original</a>. Ele também aparece como aba <b>“C original (2009)”</b>
      ao lado das implementações modernas na página <a href="#/bfs">Busca em Largura</a>.</p>
    </section>

    <section>
      <h2>Tecnologia</h2>
      <ul class="howto">
        <li>TypeScript puro, sem framework, empacotado com Vite.</li>
        <li>Desenhos em SVG com animação própria: cada passo do algoritmo é uma "fotografia" do estado, e os nós deslizam entre as posições.</li>
        <li>Destaque de sintaxe com highlight.js.</li>
        <li>Publicado no GitHub Pages por GitHub Actions a cada envio para a branch <code>main</code>.</li>
      </ul>
      <p><a class="btn" href="https://github.com/welyngton/grafos" target="_blank" rel="noopener">Código-fonte no GitHub ↗</a></p>
    </section>
  `;
}
