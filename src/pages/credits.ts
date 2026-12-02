// Créditos do trabalho original, compartilhados pelas páginas
// "Trabalho original" e "Sobre".

export const AUTHORS = ['Welyngton Jose Vinicius Dal Pra', 'Ricardo Veiga da Fonseca', 'Rafael Rotelok'];
export const PROFESSOR = 'André Guedes';
export const COURSE = 'Algoritmos e Teoria dos Grafos';
export const PROGRAM = 'Bacharelado em Ciência da Computação (BCC), Universidade Federal do Paraná (UFPR)';

export const CREDITS_HTML = `
  <section class="credits">
    <h2>Créditos</h2>
    <div class="credit-grid">
      <div>
        <h3>Autores do trabalho original</h3>
        <ul>${AUTHORS.map((a) => `<li>${a}</li>`).join('')}</ul>
      </div>
      <div>
        <h3>Professor</h3>
        <ul><li>${PROFESSOR}</li></ul>
        <h3>Disciplina</h3>
        <ul><li>${COURSE}</li><li>${PROGRAM}</li><li>2009</li></ul>
      </div>
    </div>
    <p class="muted">O trabalho foi escrito como plugin do programa <i>Grafo</i> (editor de grafos de Murilo V. G. da Silva, Oliver M. van Kaick
      e Ulisses C. Pereira, licença GPL).</p>
  </section>`;
