// Algoritmo de Dijkstra (caminhos mínimos a partir de uma origem) em várias
// linguagens. Todas as versões supõem pesos não negativos e devolvem dist[]
// e pai[]; pai[] descreve a árvore de caminhos mínimos.

import type { CodeSet } from '../core/ui';

export const dijkstraPseudo = [
  'DIJKSTRA(G, w, s):',
  '  para cada vértice v de G: dist[v] ← ∞; pai[v] ← nulo',
  '  dist[s] ← 0',
  '  Q ← fila de prioridade com todos os vértices (chave dist)',
  '  enquanto Q não estiver vazia:',
  '    u ← extrai-mínimo(Q)   // dist[u] agora é definitiva',
  '    para cada vizinho v de u:',
  '      se dist[u] + w(u, v) < dist[v]:   // relaxamento',
  '        dist[v] ← dist[u] + w(u, v); pai[v] ← u',
  '  devolva dist, pai   // pai[] descreve a árvore de caminhos mínimos',
];

export const dijkstraCode: CodeSet = {
  c: `
#include <stdio.h>
#include <limits.h>
#include <stdbool.h>

#define MAXV 100
#define INF INT_MAX

/*
 * Grafo por matriz de pesos, como no programa Grafo do trabalho original:
 * peso[u][v] > 0 indica a aresta (u, v) com esse peso; 0 indica ausência.
 */
typedef struct {
    int n;
    int peso[MAXV][MAXV];
} Grafo;

/*
 * Dijkstra com matriz: a cada volta escolhe, por varredura linear, o vértice
 * ainda não fechado com menor dist[]. Custo O(V^2), bom para grafos densos.
 * Ao final dist[v] é o custo do caminho mínimo de s até v (INF se
 * inalcançável) e pai[v] é o vértice anterior nesse caminho (-1 se não há).
 */
void dijkstra(const Grafo *g, int s, int dist[], int pai[]) {
    bool fechado[MAXV];
    for (int v = 0; v < g->n; v++) {
        dist[v] = INF;
        pai[v] = -1;
        fechado[v] = false;
    }
    dist[s] = 0;

    for (int volta = 0; volta < g->n; volta++) {
        /* extrai-mínimo: vértice aberto com menor distância */
        int u = -1;
        for (int v = 0; v < g->n; v++)
            if (!fechado[v] && dist[v] != INF && (u == -1 || dist[v] < dist[u]))
                u = v;
        if (u == -1) break;            /* o resto é inalcançável */
        fechado[u] = true;             /* dist[u] agora é definitiva */

        /* relaxa as arestas que saem de u */
        for (int v = 0; v < g->n; v++) {
            int p = g->peso[u][v];
            if (p > 0 && !fechado[v] && dist[u] + p < dist[v]) {
                dist[v] = dist[u] + p;
                pai[v] = u;
            }
        }
    }
}

/* Imprime o caminho de s até v seguindo pai[] de trás para a frente. */
void imprime_caminho(const int pai[], int v) {
    if (pai[v] != -1) {
        imprime_caminho(pai, pai[v]);
        printf(" -> ");
    }
    printf("%d", v);
}

int main(void) {
    Grafo g = { .n = 5 };
    int arestas[][3] = { {0,1,4}, {0,2,1}, {2,1,2}, {1,3,1}, {2,3,5}, {3,4,3} };
    for (int i = 0; i < 6; i++) {
        int u = arestas[i][0], v = arestas[i][1], p = arestas[i][2];
        g.peso[u][v] = g.peso[v][u] = p;   /* não direcionado */
    }
    int dist[MAXV], pai[MAXV];
    dijkstra(&g, 0, dist, pai);
    for (int v = 0; v < g.n; v++) {
        printf("dist[%d] = %d  caminho: ", v, dist[v]);
        imprime_caminho(pai, v);
        printf("\\n");
    }
    return 0;
}
`.trim(),

  cpp: `
#include <iostream>
#include <limits>
#include <queue>
#include <utility>
#include <vector>

using Peso = long long;
const Peso INF = std::numeric_limits<Peso>::max();

// adj[u] = lista de pares (v, peso).
using Grafo = std::vector<std::vector<std::pair<int, Peso>>>;

struct Resultado {
    std::vector<Peso> dist;  // custo mínimo de s até v (INF se inalcançável)
    std::vector<int> pai;    // vértice anterior no caminho mínimo (-1 se não há)
};

// Dijkstra com heap binário (priority_queue): O((V + E) log V).
// Em vez de "diminuir chave", inserimos um par novo e ignoramos os
// pares desatualizados quando saem do heap.
Resultado dijkstra(const Grafo& g, int s) {
    int n = g.size();
    Resultado r{std::vector<Peso>(n, INF), std::vector<int>(n, -1)};
    using Item = std::pair<Peso, int>;  // (distância, vértice)
    std::priority_queue<Item, std::vector<Item>, std::greater<Item>> q;
    r.dist[s] = 0;
    q.push({0, s});
    while (!q.empty()) {
        auto [d, u] = q.top();
        q.pop();
        if (d > r.dist[u]) continue;     // par desatualizado
        for (auto [v, w] : g[u]) {
            if (r.dist[u] + w < r.dist[v]) {   // relaxamento
                r.dist[v] = r.dist[u] + w;
                r.pai[v] = u;
                q.push({r.dist[v], v});
            }
        }
    }
    return r;
}

int main() {
    Grafo g(5);
    auto aresta = [&](int u, int v, Peso w) { g[u].push_back({v, w}); g[v].push_back({u, w}); };
    aresta(0, 1, 4); aresta(0, 2, 1); aresta(2, 1, 2);
    aresta(1, 3, 1); aresta(2, 3, 5); aresta(3, 4, 3);
    Resultado r = dijkstra(g, 0);
    for (int v = 0; v < 5; v++)
        std::cout << "dist[" << v << "] = " << r.dist[v] << "  pai = " << r.pai[v] << "\\n";
}
`.trim(),

  java: `
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.PriorityQueue;

public class Dijkstra {
    /** Aresta para o vizinho v com peso w. */
    record Aresta(int v, long w) {}

    public final long[] dist;  // custo mínimo de s até v (Long.MAX_VALUE se inalcançável)
    public final int[] pai;    // vértice anterior no caminho mínimo (-1 se não há)

    /**
     * Dijkstra com fila de prioridade: O((V + E) log V).
     * Requer pesos não negativos.
     */
    public Dijkstra(List<List<Aresta>> adj, int s) {
        int n = adj.size();
        dist = new long[n];
        pai = new int[n];
        Arrays.fill(dist, Long.MAX_VALUE);
        Arrays.fill(pai, -1);
        dist[s] = 0;
        // Itens (distância, vértice); itens desatualizados são ignorados.
        PriorityQueue<long[]> q = new PriorityQueue<>((a, b) -> Long.compare(a[0], b[0]));
        q.add(new long[] {0, s});
        while (!q.isEmpty()) {
            long[] item = q.poll();
            int u = (int) item[1];
            if (item[0] > dist[u]) continue;
            for (Aresta a : adj.get(u)) {
                if (dist[u] + a.w() < dist[a.v()]) {   // relaxamento
                    dist[a.v()] = dist[u] + a.w();
                    pai[a.v()] = u;
                    q.add(new long[] {dist[a.v()], a.v()});
                }
            }
        }
    }

    /** Caminho de s até v, reconstruído a partir de pai[]. */
    public List<Integer> caminho(int v) {
        List<Integer> c = new ArrayList<>();
        if (dist[v] == Long.MAX_VALUE) return c;
        for (int x = v; x != -1; x = pai[x]) c.add(0, x);
        return c;
    }

    public static void main(String[] args) {
        int n = 5;
        List<List<Aresta>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        int[][] es = { {0,1,4}, {0,2,1}, {2,1,2}, {1,3,1}, {2,3,5}, {3,4,3} };
        for (int[] e : es) {
            adj.get(e[0]).add(new Aresta(e[1], e[2]));
            adj.get(e[1]).add(new Aresta(e[0], e[2]));
        }
        Dijkstra d = new Dijkstra(adj, 0);
        for (int v = 0; v < n; v++)
            System.out.println("dist[" + v + "] = " + d.dist[v] + "  caminho: " + d.caminho(v));
    }
}
`.trim(),

  python: `
import heapq
from math import inf


def dijkstra(adj, s):
    """Caminhos mínimos a partir de s (pesos não negativos).

    adj: lista em que adj[u] é uma lista de pares (v, peso).
    Devolve (dist, pai): dist[v] é o custo mínimo de s até v (inf se
    inalcançável) e pai[v] o vértice anterior no caminho (None se não há).
    Custo O((V + E) log V) com heap binário.
    """
    n = len(adj)
    dist = [inf] * n
    pai = [None] * n
    dist[s] = 0
    heap = [(0, s)]                 # (distância, vértice)
    while heap:
        d, u = heapq.heappop(heap)  # extrai-mínimo
        if d > dist[u]:
            continue                # item desatualizado
        for v, w in adj[u]:
            if dist[u] + w < dist[v]:   # relaxamento
                dist[v] = dist[u] + w
                pai[v] = u
                heapq.heappush(heap, (dist[v], v))
    return dist, pai


def caminho(pai, v):
    """Reconstrói o caminho até v seguindo pai[] de trás para a frente."""
    c = []
    while v is not None:
        c.append(v)
        v = pai[v]
    return c[::-1]


if __name__ == "__main__":
    adj = [[] for _ in range(5)]
    for u, v, w in [(0, 1, 4), (0, 2, 1), (2, 1, 2), (1, 3, 1), (2, 3, 5), (3, 4, 3)]:
        adj[u].append((v, w))
        adj[v].append((u, w))
    dist, pai = dijkstra(adj, 0)
    for v in range(5):
        print(f"dist[{v}] = {dist[v]}  caminho: {caminho(pai, v)}")
`.trim(),

  typescript: `
type Aresta = { v: number; w: number };

/**
 * Dijkstra a partir de s, para pesos não negativos.
 * Esta versão usa busca linear pelo mínimo (O(V²)), simples e didática;
 * com um heap binário o custo cai para O((V + E) log V).
 * @returns dist[v] (Infinity se inalcançável) e pai[v] (-1 se não há).
 */
export function dijkstra(adj: Aresta[][], s: number) {
  const n = adj.length;
  const dist = Array<number>(n).fill(Infinity);
  const pai = Array<number>(n).fill(-1);
  const fechado = Array<boolean>(n).fill(false);
  dist[s] = 0;
  for (;;) {
    // extrai-mínimo: vértice aberto com menor dist[]
    let u = -1;
    for (let v = 0; v < n; v++)
      if (!fechado[v] && dist[v] < Infinity && (u < 0 || dist[v] < dist[u])) u = v;
    if (u < 0) break;
    fechado[u] = true; // dist[u] agora é definitiva
    for (const { v, w } of adj[u]) {
      if (dist[u] + w < dist[v]) { // relaxamento
        dist[v] = dist[u] + w;
        pai[v] = u;
      }
    }
  }
  return { dist, pai };
}

/** Caminho de s até v reconstruído a partir de pai[]. */
export function caminho(pai: number[], v: number): number[] {
  const c: number[] = [];
  for (let x = v; x !== -1; x = pai[x]) c.unshift(x);
  return c;
}

// Exemplo
const adj: Aresta[][] = Array.from({ length: 5 }, () => []);
for (const [u, v, w] of [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5], [3, 4, 3]]) {
  adj[u].push({ v, w });
  adj[v].push({ v: u, w });
}
const { dist, pai } = dijkstra(adj, 0);
dist.forEach((d, v) => console.log(\`dist[\${v}] = \${d}  caminho: \${caminho(pai, v).join(' -> ')}\`));
`.trim(),
};
