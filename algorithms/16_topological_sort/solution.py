import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

VERTICES = data["vertices"]
EDGES = data["edges"]


def build(vertices, edges):
    g = {}
    for v in vertices:
        g[v] = []
    for e in edges:
        g[e[0]].append(e[1])
    return g


# алгоритм Кана
def topological_sort(g):
    indeg = {}
    for v in g:
        indeg[v] = 0
    for v in g:
        for u in g[v]:
            indeg[u] += 1

    queue = []
    for v in sorted(g):
        if indeg[v] == 0:
            queue.append(v)

    order = []
    while len(queue) > 0:
        v = queue.pop(0)
        order.append(v)
        for u in sorted(g[v]):
            indeg[u] -= 1
            if indeg[u] == 0:
                queue.append(u)

    # если вывели не все вершины - значит есть цикл
    stuck = []
    for v in g:
        if indeg[v] > 0:
            stuck.append(v)
    return order, stuck


if __name__ == "__main__":
    g = build(VERTICES, EDGES)
    order, stuck = topological_sort(g)
    print("порядок:", order)
    print("есть цикл:", len(stuck) > 0)

    g = build(VERTICES, EDGES + [["F", "B"]])
    order, stuck = topological_sort(g)
    print("добавили F -> B")
    print("успели вывести:", order)
    print("застряли:", stuck)
    print("есть цикл:", len(stuck) > 0)
