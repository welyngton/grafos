/** Codigo desenvolvido por Rafael Rotelok - GRR20053337 *******************/
/************************** Ricardo Veiga da Fonseca - GRR20053499 *********/
/************************** Welyngton Jose Vinicius Dal Pra - GRR20054107 **/

#include <stdio.h>
#include <stdlib.h>
#include "pgin.h"
#include "graph.h"
#include "step.h"

#define MAXTAM 100  // Numero maximo de vertices enfileirados.

Pgin *pgin_info(void) {
  Pgin *pgin;

  pgin = (Pgin *) malloc(2*sizeof(Pgin));

  pgin[0].type = PGIN_STEP_ALG;     // Define o tipo do plugin. 
  pgin[0].label = "BuscaLargura_rarot05_rivfo05_wepra05";   // Define o nome do plugin.
  pgin[0].name = "BuscaLargura_rarot05_rivfo05_wepra05";    // (Deve ter o mesmo nome do *.c e .so).
  pgin[0].flags = 0;

  pgin[1].type = 0;
  pgin[1].label = 0;
  pgin[1].name = 0;
  pgin[1].flags = 0;

  return pgin;
}

int BuscaLargura_rarot05_rivfo05_wepra05 (Graph *G, char *mess, int indx, List *arc_edges, List *verts) {   // Faz uma busca em largura
  Node N;       // Define um vertice.                                                                       // do grafo passado como parametro.
  SEdge E;      // Define a aresta.                                                                         // (Usado pelo programa GRAFO).

  int i, j, k;
  int tam_fila = 0;   // Fila esta inicialmente vazia.
  int fila[MAXTAM];   // Fila usada para gerenciamento da exploracao.
#ifdef NDEBUG
  int i_db;
#endif


  if (G->size == 0) {     // Verifica se o grafo esta vazio.
#ifdef NDEBUG
    printf ("\nERRO: O Grafo esta vazio!\n");
#endif
    sprintf (mess, "O Grafo acima esta vazio!");    // Imprime na Barra de Status do programa.
    return -1;
  }
  AddStep (G, arc_edges, verts);    // Calcula o proximo passo.

  fila[tam_fila] = 0;   // Enfileira.

#ifdef NDEBUG
  printf("N[0] entrou na fila. -> {0}\n");
#endif

  G->vertex[0].mark = 1;    // Marca o vertice como explorado.

#ifdef NDEBUG
  printf("N[0] foi marcado.\n");
#endif

  N = MakeNode(&tam_fila, sizeof(int));	    // Coloca em um novo nodo o vertice de maior grau.
  InsertNode(verts, N);                 // Coloca o nodo na lista de vertices especiais.
  AddStep(G, arc_edges, verts);           // Calcula o proximo passo.

#ifdef NDEBUG
  printf("--Calculando proximo passo.--\n\n");
#endif

  while (tam_fila > -1) {           // Enquanto a fila nao for vazia.
    for (j=0; j < G->size; j++)                             // Verifica se existe
      if ((G->edge[fila[0]][j]) && !(G->vertex[j].mark))    // algum vertice que nao
        break;                                              // foi explorado ainda.

    if ((G->edge[fila[0]][j]) && !(G->vertex[j].mark)) {    // Se existe algum vizinho nao visitado.
      E.u = fila[0];    // Atribui 'fila[0]'
      E.v = j;          // e 'j' a aresta simples.

#ifdef NDEBUG
      printf("E[%d, %d] foi marcada.\n", fila[0], j);
#endif

      i = fila[0];
      N = MakeNode (&E, sizeof(SEdge));   // Coloca em um novo nodo a aresta simples.
      InsertNode (arc_edges, N);          // Coloca o nodo na lista de arestas especiais.

      tam_fila++;               // Enfileira.
      fila[tam_fila] = j;       // .

#ifdef NDEBUG
      printf ("N[%d] entrou na fila. -> {", j);
      for(i_db=0; i_db <= tam_fila; i_db++)
      printf("%d,",fila[i_db]);
      printf("}\n");
#endif

      G->vertex[j].mark = 1;  // Marca o vertice.

#ifdef NDEBUG
      printf ("E[%d, %d] foi marcada.\n", i, j);
#endif

      AddStep (G, arc_edges, verts);  // Calcula o proximo passo.

#ifdef NDEBUG
      printf ("--Calculando proximo passo.--\n\n");
#endif
//  break;
    }
    else {    // Caso todos os vizinhos ja tenham sido visitados.

#ifdef NDEBUG
      printf ("N[%d] saiu da fila. -> {", fila[0]);
      for(i_db=1; i_db <= tam_fila; i_db++)
        printf("%d,",fila[i_db]);
      printf("}\n");
#endif

      for (k=0; k <= tam_fila; k++)   // Desinfilera.
        fila[k] = fila[k+1];          // .
      tam_fila--;                     // .
    }
  }
  puts("Fim dos calculos!");
  return 0;
}
