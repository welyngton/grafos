# 🌳 Árvores: aprenda vendo

Aplicativo web educacional, em TypeScript e rodando **somente no navegador**, para ensino e demonstração de **árvores** em
estruturas de dados e teoria dos grafos. Cada algoritmo é animado passo a passo, com o pseudocódigo destacado e implementações
em **C, C++, Java, Python e TypeScript**.

**Acesse:** https://welyngton.github.io/arvores/

## Conteúdo

| Página | O que mostra |
| --- | --- |
| Início | O que é uma árvore e a terminologia (raiz, pai, filhos, altura...), com exemplo interativo |
| Grafos: representação e operações | Matriz e lista de adjacência ao vivo; inserir/remover vértice e aresta, vizinhos, grau, existe aresta |
| **Busca em Largura** ★ | Fila, distâncias e a árvore BFS (o algoritmo do trabalho original) |
| Busca em Profundidade | Pilha de recursão, tempos de descoberta/término e a árvore DFS |
| Árvore Geradora Mínima | Prim e Kruskal (com união-busca) em grafos com pesos editáveis |
| Árvore Binária de Busca | Busca, inserção e remoção (com sucessor) |
| Percursos | Pré-ordem, em-ordem, pós-ordem e por nível |
| Árvore AVL | Fatores de balanceamento e rotações simples e duplas |
| Heap binário | Árvore completa guardada em vetor: inserir, extrair mínimo, construir em O(n) |
| Código original em C (2009) | O plugin de Busca em Largura original, com explicação trecho a trecho |

Nas páginas de grafos é possível editar o grafo: clique no espaço vazio para criar um vértice, clique em dois vértices para
criar ou remover uma aresta, arraste para mover e use <kbd>Shift</kbd>+clique para apagar.

## Trabalho original

O projeto nasceu de um trabalho da disciplina **Algoritmos e Teoria dos Grafos** do Bacharelado em Ciência da Computação
da **UFPR** (2009), ministrada pelo professor **André Guedes**: um plugin de Busca em Largura para o programa *Grafo*.

Autores do trabalho original:

- Welyngton Jose Vinicius Dal Pra
- Ricardo Veiga da Fonseca
- Rafael Rotelok

O código original está preservado em [`trabalho-original/`](trabalho-original/) e também pode ser lido no próprio aplicativo
(menu **Código original em C**, ou a aba **C original (2009)** na página da Busca em Largura).

## Como rodar localmente

Requer Node.js 18 ou mais recente.

```bash
npm install
npm run dev      # servidor de desenvolvimento em http://localhost:5173/arvores/
npm run build    # verifica os tipos e gera a versão estática em dist/
npm run preview  # serve a pasta dist/
```

## Organização do código

```
src/
  main.ts            menu, tema e roteamento por hash (#/bfs, #/abb, ...)
  style.css          estilos (tema claro e escuro)
  core/
    scene.ts         renderizador SVG com animação entre passos (nós com id estável)
    player.ts        reprodutor de passos (inspirado no step.c do programa Grafo)
    graph.ts         modelo de grafo, grafos de exemplo e editor interativo
    bintree.ts       árvore binária: nós, cópia, layout
    ui.ts            painel de código, pseudocódigo, fila/pilha, esqueleto das páginas
  code/              pseudocódigo e implementações em 5 linguagens de cada algoritmo
  pages/             uma página por tema; cada uma gera a lista de passos do algoritmo
trabalho-original/   código em C entregue em 2009
```

Cada algoritmo é executado uma vez e gera uma lista de **quadros** (o estado das estruturas, a linha do pseudocódigo e uma
explicação). O reprodutor navega por esses quadros e o renderizador anima a transição entre eles.

## Publicação

O workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) compila e publica no GitHub Pages a cada push na
branch `main`. Em *Settings → Pages*, a origem (*Source*) deve estar como **GitHub Actions**.
