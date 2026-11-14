import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

EDGES = []
for e in data["edges"]:
    EDGES.append((e[0], e[1], e[2]))


def get_weight(e):
    return e[2]


def minimum_spanning_tree(edges):
    # у каждой вершины своя компонента
    comp = {}
    for e in edges:
        comp[e[0]] = e[0]
        comp[e[1]] = e[1]

    tree = []
    skipped = []
    total = 0
    for e in sorted(edges, key=get_weight):
        a = comp[e[0]]
        b = comp[e[1]]
        if a == b:
            skipped.append(e)
            continue
        tree.append(e)
        total += e[2]
        # объединяем: все из компоненты b переносим в a
        for v in comp:
            if comp[v] == b:
                comp[v] = a
    return tree, total, skipped


if __name__ == "__main__":
    tree, total, skipped = minimum_spanning_tree(EDGES)
    print("ребра остова:")
    for e in tree:
        print(" ", e[0] + e[1], "=", e[2])
    print("общий вес:", total)
    print("ребер:", len(tree), "(это |V| - 1)")
    print("пропустили, иначе был бы цикл:")
    for e in skipped:
        print(" ", e[0] + e[1], "=", e[2])
    print("как не допускаю цикл: у каждой вершины номер компоненты, ребро беру только если концы в разных компонентах")
