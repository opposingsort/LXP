import heapq
import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

EDGES = data["edges"]


def build(edges):
    g = {}
    for e in edges:
        a, b, w = e[0], e[1], e[2]
        if a not in g:
            g[a] = []
        if b not in g:
            g[b] = []
        g[a].append((b, w))
        g[b].append((a, w))
    return g


def prim(g, start):
    visited = [start]
    heap = []
    for v, w in g[start]:
        heapq.heappush(heap, (w, start, v))

    tree = []
    total = 0
    while len(heap) > 0 and len(visited) < len(g):
        w, a, b = heapq.heappop(heap)
        if b in visited:
            continue
        visited.append(b)
        tree.append((a, b, w))
        total += w
        for v, w2 in g[b]:
            if v not in visited:
                heapq.heappush(heap, (w2, b, v))

    connected = len(visited) == len(g)
    return tree, total, connected


if __name__ == "__main__":
    g = build(EDGES)
    tree, total, connected = prim(g, "A")
    print("порядок добавления:")
    for e in tree:
        print(" ", e[0] + e[1], "=", e[2])
    print("вес:", total, "ребер:", len(tree), "связный:", connected)

    print()
    print("добавили отдельно F-G:")
    g = build(EDGES + [["F", "G", 3]])
    tree, total, connected = prim(g, "A")
    print("  ребра:", tree)
    print("  связный:", connected)
