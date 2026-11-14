import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

INF = float("inf")
EDGES = data["edges"]


def bellman_ford(edges, start):
    vertices = []
    for e in edges:
        if e[0] not in vertices:
            vertices.append(e[0])
        if e[1] not in vertices:
            vertices.append(e[1])
    vertices.sort()

    dist = {}
    prev = {}
    for v in vertices:
        dist[v] = INF
        prev[v] = None
    dist[start] = 0

    for i in range(len(vertices) - 1):
        changed = False
        for e in edges:
            a, b, w = e[0], e[1], e[2]
            if dist[a] + w < dist[b]:
                dist[b] = dist[a] + w
                prev[b] = a
                changed = True
        if not changed:
            break

    # TODO: Сделай вывод самого цикла
    for e in edges:
        a, b, w = e[0], e[1], e[2]
        if dist[a] + w < dist[b]:
            prev[b] = a
            return dist, prev, get_cycle(prev, b, len(vertices))
    return dist, prev, None


def get_cycle(prev, v, n):
    # отходим назад n раз, чтобы точно оказаться внутри цикла
    for i in range(n):
        v = prev[v]
    cycle = [v]
    x = prev[v]
    while x != v:
        cycle.append(x)
        x = prev[x]
    cycle.append(v)
    cycle.reverse()
    return cycle


def get_path(prev, v):
    way = []
    while v is not None:
        way.append(v)
        v = prev[v]
    way.reverse()
    return way


if __name__ == "__main__":
    dist, prev, cycle = bellman_ford(EDGES, "A")
    print("расстояния:", dist)
    print("предки:", prev)
    for v in dist:
        print("  A ->", v, ":", get_path(prev, v), "=", dist[v])
    print("отрицательный цикл:", cycle)

    print()
    print("добавили ребро E -> B = -7")
    dist, prev, cycle = bellman_ford(EDGES + [["E", "B", -7]], "A")
    print("отрицательный цикл:", cycle, "вес:", -2 + 4 - 7)
