// Grafos: representações (matriz e lista de adjacência) e operações básicas.

import type { CodeSet } from '../core/ui';

export type GraphOp = 'neighbors' | 'degree' | 'hasEdge' | 'addEdge' | 'removeEdge' | 'addVertex' | 'removeVertex';

export const graphOpPseudo: Record<GraphOp, string[]> = {
  neighbors: [
    'VIZINHOS(G, u):',
    '  // matriz: percorre a linha u inteira — O(V)',
    '  para v ← 0 até n−1: se M[u][v] = 1: devolva v',
    '  // lista: percorre só os vizinhos — O(grau(u))',
    '  para cada v em L[u]: devolva v',
  ],
  degree: [
    'GRAU(G, u):',
    '  // matriz: soma a linha u — O(V)',
    '  grau ← Σ M[u][v] para v ← 0 até n−1',
    '  // lista: tamanho da lista — O(1) se o tamanho é guardado',
    '  grau ← |L[u]|',
  ],
  hasEdge: [
    'EXISTE-ARESTA(G, u, v):',
    '  // matriz: acesso direto — O(1)',
    '  devolva M[u][v] = 1',
    '  // lista: procura v na lista de u — O(grau(u))',
    '  para cada x em L[u]: se x = v: devolva verdadeiro',
    '  devolva falso',
  ],
  addEdge: [
    'INSERE-ARESTA(G, u, v):',
    '  // matriz: O(1)',
    '  M[u][v] ← 1; M[v][u] ← 1   // não direcionado: simétrica',
    '  // lista: O(1) (sem checar repetição)',
    '  acrescenta v em L[u]; acrescenta u em L[v]',
  ],
  removeEdge: [
    'REMOVE-ARESTA(G, u, v):',
    '  // matriz: O(1)',
    '  M[u][v] ← 0; M[v][u] ← 0',
    '  // lista: precisa achar o elemento — O(grau)',
    '  retira v de L[u]; retira u de L[v]',
  ],
  addVertex: [
    'INSERE-VÉRTICE(G):',
    '  // matriz: nova linha e nova coluna — O(V²) se realocar',
    '  aumenta M para (n+1)×(n+1), preenchendo com 0',
    '  // lista: nova lista vazia — O(1)',
    '  L[n] ← lista vazia; n ← n + 1',
  ],
  removeVertex: [
    'REMOVE-VÉRTICE(G, u):',
    '  para cada vizinho v de u: REMOVE-ARESTA(G, u, v)',
    '  // matriz: apaga a linha e a coluna u — O(V²)',
    '  // lista: apaga L[u] e renumera os vértices > u — O(V + E)',
    '  n ← n − 1',
  ],
};

export const graphOpCode: CodeSet = {
  c: `
#include <stdbool.h>
#include <stdlib.h>
#include <string.h>

/* ======================= Matriz de adjacência ======================= */
/* Como no programa Grafo do trabalho original: edge[u][v] != 0 se há aresta. */

#define MAXV 100

typedef struct {
    int n;                     /* número de vértices */
    char m[MAXV][MAXV];        /* m[u][v] = 1 se existe a aresta {u, v} */
} GrafoMatriz;

void gm_inicia(GrafoMatriz *g) { g->n = 0; memset(g->m, 0, sizeof g->m); }

int gm_insere_vertice(GrafoMatriz *g) {          /* devolve o id do novo vértice */
    int u = g->n++;
    for (int i = 0; i < g->n; i++) g->m[u][i] = g->m[i][u] = 0;
    return u;
}

void gm_insere_aresta(GrafoMatriz *g, int u, int v) { g->m[u][v] = g->m[v][u] = 1; }  /* O(1) */
void gm_remove_aresta(GrafoMatriz *g, int u, int v) { g->m[u][v] = g->m[v][u] = 0; }  /* O(1) */
bool gm_existe_aresta(const GrafoMatriz *g, int u, int v) { return g->m[u][v]; }       /* O(1) */

int gm_grau(const GrafoMatriz *g, int u) {        /* O(V): soma a linha */
    int d = 0;
    for (int v = 0; v < g->n; v++) d += g->m[u][v];
    return d;
}

/* Remove u deslocando as linhas e colunas seguintes: O(V²). */
void gm_remove_vertice(GrafoMatriz *g, int u) {
    for (int i = u; i < g->n - 1; i++)
        for (int j = 0; j < g->n; j++) g->m[i][j] = g->m[i + 1][j];   /* sobe linhas */
    for (int j = u; j < g->n - 1; j++)
        for (int i = 0; i < g->n - 1; i++) g->m[i][j] = g->m[i][j + 1]; /* puxa colunas */
    g->n--;
}

/* ======================== Lista de adjacência ======================== */

typedef struct No { int v; struct No *prox; } No;

typedef struct {
    int n;
    No *adj[MAXV];             /* adj[u] = lista ligada dos vizinhos de u */
    int grau[MAXV];
} GrafoLista;

void gl_inicia(GrafoLista *g) { g->n = 0; }

int gl_insere_vertice(GrafoLista *g) {            /* O(1) */
    g->adj[g->n] = NULL;
    g->grau[g->n] = 0;
    return g->n++;
}

static void empilha(GrafoLista *g, int u, int v) {
    No *x = malloc(sizeof(No));
    x->v = v; x->prox = g->adj[u]; g->adj[u] = x;
    g->grau[u]++;
}

void gl_insere_aresta(GrafoLista *g, int u, int v) { empilha(g, u, v); empilha(g, v, u); }  /* O(1) */

static void retira(GrafoLista *g, int u, int v) {   /* O(grau(u)) */
    for (No **p = &g->adj[u]; *p; p = &(*p)->prox)
        if ((*p)->v == v) { No *x = *p; *p = x->prox; free(x); g->grau[u]--; return; }
}

void gl_remove_aresta(GrafoLista *g, int u, int v) { retira(g, u, v); retira(g, v, u); }

bool gl_existe_aresta(const GrafoLista *g, int u, int v) {   /* O(grau(u)) */
    for (No *x = g->adj[u]; x; x = x->prox) if (x->v == v) return true;
    return false;
}

int gl_grau(const GrafoLista *g, int u) { return g->grau[u]; }   /* O(1) */
`,
  cpp: `
#include <algorithm>
#include <vector>

// ---------------- Matriz de adjacência ----------------
class GrafoMatriz {
    std::vector<std::vector<bool>> m;   // m[u][v] == true se existe {u, v}
public:
    int n() const { return static_cast<int>(m.size()); }

    int insereVertice() {                         // O(V): nova linha e coluna
        for (auto& linha : m) linha.push_back(false);
        m.emplace_back(m.size() + 1, false);
        return n() - 1;
    }
    void removeVertice(int u) {                   // O(V²) no pior caso
        m.erase(m.begin() + u);
        for (auto& linha : m) linha.erase(linha.begin() + u);
    }
    void insereAresta(int u, int v) { m[u][v] = m[v][u] = true; }    // O(1)
    void removeAresta(int u, int v) { m[u][v] = m[v][u] = false; }   // O(1)
    bool existeAresta(int u, int v) const { return m[u][v]; }       // O(1)
    int grau(int u) const { return static_cast<int>(std::count(m[u].begin(), m[u].end(), true)); }  // O(V)
    std::vector<int> vizinhos(int u) const {      // O(V)
        std::vector<int> r;
        for (int v = 0; v < n(); v++) if (m[u][v]) r.push_back(v);
        return r;
    }
};

// ---------------- Lista de adjacência ----------------
class GrafoLista {
    std::vector<std::vector<int>> adj;  // adj[u] = vizinhos de u
public:
    int n() const { return static_cast<int>(adj.size()); }

    int insereVertice() { adj.emplace_back(); return n() - 1; }     // O(1) amortizado
    void removeVertice(int u) {                                    // O(V + E)
        adj.erase(adj.begin() + u);
        for (auto& lista : adj) {
            lista.erase(std::remove(lista.begin(), lista.end(), u), lista.end());
            for (int& v : lista) if (v > u) v--;                     // renumera
        }
    }
    void insereAresta(int u, int v) { adj[u].push_back(v); adj[v].push_back(u); }   // O(1)
    void removeAresta(int u, int v) {                                              // O(grau)
        adj[u].erase(std::find(adj[u].begin(), adj[u].end(), v));
        adj[v].erase(std::find(adj[v].begin(), adj[v].end(), u));
    }
    bool existeAresta(int u, int v) const {                                        // O(grau)
        return std::find(adj[u].begin(), adj[u].end(), v) != adj[u].end();
    }
    int grau(int u) const { return static_cast<int>(adj[u].size()); }             // O(1)
    const std::vector<int>& vizinhos(int u) const { return adj[u]; }              // O(1)
};
`,
  java: `
import java.util.*;

/** Operações comuns às duas representações (grafo não direcionado). */
interface Grafo {
    int insereVertice();
    void removeVertice(int u);
    void insereAresta(int u, int v);
    void removeAresta(int u, int v);
    boolean existeAresta(int u, int v);
    int grau(int u);
    List<Integer> vizinhos(int u);
}

/** Matriz de adjacência: existeAresta em O(1), memória O(V²). */
class GrafoMatriz implements Grafo {
    private boolean[][] m = new boolean[0][0];

    public int insereVertice() {                       // O(V²): copia a matriz
        int n = m.length;
        boolean[][] nova = new boolean[n + 1][n + 1];
        for (int i = 0; i < n; i++) System.arraycopy(m[i], 0, nova[i], 0, n);
        m = nova;
        return n;
    }
    public void removeVertice(int u) {                 // O(V²)
        int n = m.length;
        boolean[][] nova = new boolean[n - 1][n - 1];
        for (int i = 0, a = 0; i < n; i++) {
            if (i == u) continue;
            for (int j = 0, b = 0; j < n; j++) if (j != u) nova[a][b++] = m[i][j];
            a++;
        }
        m = nova;
    }
    public void insereAresta(int u, int v) { m[u][v] = m[v][u] = true; }
    public void removeAresta(int u, int v) { m[u][v] = m[v][u] = false; }
    public boolean existeAresta(int u, int v) { return m[u][v]; }
    public int grau(int u) { int d = 0; for (boolean b : m[u]) if (b) d++; return d; }
    public List<Integer> vizinhos(int u) {
        List<Integer> r = new ArrayList<>();
        for (int v = 0; v < m.length; v++) if (m[u][v]) r.add(v);
        return r;
    }
}

/** Lista de adjacência: memória O(V + E), ideal para grafos esparsos. */
class GrafoLista implements Grafo {
    private final List<List<Integer>> adj = new ArrayList<>();

    public int insereVertice() { adj.add(new ArrayList<>()); return adj.size() - 1; }
    public void removeVertice(int u) {
        adj.remove(u);
        for (List<Integer> l : adj) {
            l.remove(Integer.valueOf(u));
            l.replaceAll(v -> v > u ? v - 1 : v);      // renumera
        }
    }
    public void insereAresta(int u, int v) { adj.get(u).add(v); adj.get(v).add(u); }
    public void removeAresta(int u, int v) {
        adj.get(u).remove(Integer.valueOf(v));
        adj.get(v).remove(Integer.valueOf(u));
    }
    public boolean existeAresta(int u, int v) { return adj.get(u).contains(v); }
    public int grau(int u) { return adj.get(u).size(); }
    public List<Integer> vizinhos(int u) { return Collections.unmodifiableList(adj.get(u)); }
}
`,
  python: `
class GrafoMatriz:
    """Matriz de adjacência: existe_aresta em O(1), memória O(V²)."""

    def __init__(self, n: int = 0):
        self.m = [[0] * n for _ in range(n)]

    def insere_vertice(self) -> int:          # O(V): nova coluna + nova linha
        for linha in self.m:
            linha.append(0)
        self.m.append([0] * (len(self.m) + 1))
        return len(self.m) - 1

    def remove_vertice(self, u: int) -> None:  # O(V²)
        del self.m[u]
        for linha in self.m:
            del linha[u]

    def insere_aresta(self, u: int, v: int) -> None:
        self.m[u][v] = self.m[v][u] = 1       # simétrica (não direcionado)

    def remove_aresta(self, u: int, v: int) -> None:
        self.m[u][v] = self.m[v][u] = 0

    def existe_aresta(self, u: int, v: int) -> bool:
        return self.m[u][v] == 1

    def grau(self, u: int) -> int:            # O(V)
        return sum(self.m[u])

    def vizinhos(self, u: int) -> list[int]:  # O(V)
        return [v for v, b in enumerate(self.m[u]) if b]


class GrafoLista:
    """Lista de adjacência: memória O(V + E)."""

    def __init__(self, n: int = 0):
        self.adj: list[list[int]] = [[] for _ in range(n)]

    def insere_vertice(self) -> int:          # O(1)
        self.adj.append([])
        return len(self.adj) - 1

    def remove_vertice(self, u: int) -> None:  # O(V + E)
        del self.adj[u]
        self.adj = [[v - 1 if v > u else v for v in lista if v != u] for lista in self.adj]

    def insere_aresta(self, u: int, v: int) -> None:   # O(1)
        self.adj[u].append(v)
        self.adj[v].append(u)

    def remove_aresta(self, u: int, v: int) -> None:   # O(grau)
        self.adj[u].remove(v)
        self.adj[v].remove(u)

    def existe_aresta(self, u: int, v: int) -> bool:   # O(grau)
        return v in self.adj[u]

    def grau(self, u: int) -> int:                     # O(1)
        return len(self.adj[u])

    def vizinhos(self, u: int) -> list[int]:
        return self.adj[u]
`,
  typescript: `
/** Operações comuns às duas representações (grafo não direcionado). */
interface Grafo {
  insereVertice(): number;
  removeVertice(u: number): void;
  insereAresta(u: number, v: number): void;
  removeAresta(u: number, v: number): void;
  existeAresta(u: number, v: number): boolean;
  grau(u: number): number;
  vizinhos(u: number): number[];
}

/** Matriz de adjacência: existeAresta em O(1), memória O(V²). */
export class GrafoMatriz implements Grafo {
  private m: boolean[][] = [];

  insereVertice(): number {
    for (const linha of this.m) linha.push(false);
    this.m.push(new Array(this.m.length + 1).fill(false));
    return this.m.length - 1;
  }
  removeVertice(u: number): void {
    this.m.splice(u, 1);
    for (const linha of this.m) linha.splice(u, 1);
  }
  insereAresta(u: number, v: number): void { this.m[u][v] = this.m[v][u] = true; }
  removeAresta(u: number, v: number): void { this.m[u][v] = this.m[v][u] = false; }
  existeAresta(u: number, v: number): boolean { return this.m[u][v]; }
  grau(u: number): number { return this.m[u].filter(Boolean).length; }
  vizinhos(u: number): number[] {
    return this.m[u].flatMap((b, v) => (b ? [v] : []));
  }
}

/** Lista de adjacência: memória O(V + E). */
export class GrafoLista implements Grafo {
  private adj: number[][] = [];

  insereVertice(): number { return this.adj.push([]) - 1; }
  removeVertice(u: number): void {
    this.adj.splice(u, 1);
    this.adj = this.adj.map((l) => l.filter((v) => v !== u).map((v) => (v > u ? v - 1 : v)));
  }
  insereAresta(u: number, v: number): void { this.adj[u].push(v); this.adj[v].push(u); }
  removeAresta(u: number, v: number): void {
    this.adj[u] = this.adj[u].filter((x) => x !== v);
    this.adj[v] = this.adj[v].filter((x) => x !== u);
  }
  existeAresta(u: number, v: number): boolean { return this.adj[u].includes(v); }
  grau(u: number): number { return this.adj[u].length; }
  vizinhos(u: number): number[] { return this.adj[u]; }
}
`,
};
