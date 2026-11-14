import json
import os
from itertools import permutations

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)


# Задача 1. Задержки в сети
# TODO: Сделай корзины по расстоянию вместо кучи, нужно O(r)
def total_delay(r, entry_points, wires):
    g = []
    for i in range(r):
        g.append([])
    total_len = 0
    for w in wires:
        a, b, length = w[0], w[1], w[2]
        g[a].append((b, length))
        g[b].append((a, length))
        total_len += length

    # buckets[d] - вершины, до которых сейчас расстояние d
    buckets = []
    for i in range(total_len + 1):
        buckets.append([])

    dist = [None] * r
    for s in entry_points:
        dist[s] = 0
        buckets[0].append(s)

    for d in range(total_len + 1):
        for v in buckets[d]:
            if dist[v] != d:
                continue
            for to, length in g[v]:
                nd = d + length
                if dist[to] is None or nd < dist[to]:
                    dist[to] = nd
                    buckets[nd].append(to)

    return sum(dist), dist


# Задача 2. Свадебное путешествие
def bfs(g, start):
    dist = {start: 0}
    parent = {start: None}
    queue = [start]
    while len(queue) > 0:
        v = queue.pop(0)
        if v not in g:
            continue
        for u in g[v]:
            if u not in dist:
                dist[u] = dist[v] + 1
                parent[u] = v
                queue.append(u)
    return dist, parent


def get_path(parent, goal):
    way = []
    while goal is not None:
        way.append(goal)
        goal = parent[goal]
    way.reverse()
    return way


def honeymoon(flights, home, cities):
    g = {}
    for fl in flights:
        if fl[0] not in g:
            g[fl[0]] = []
        g[fl[0]].append(fl[1])

    # bfs из дома и из каждого города
    res = {}
    for c in [home] + list(cities):
        res[c] = bfs(g, c)

    best = None
    for order in permutations(cities):
        stops = [home] + list(order) + [home]
        route = [home]
        count = 0
        ok = True
        for i in range(len(stops) - 1):
            dist, parent = res[stops[i]]
            if stops[i + 1] not in dist:
                ok = False
                break
            part = get_path(parent, stops[i + 1])
            route += part[1:]
            count += len(part) - 1
        if ok and (best is None or count < best[0]):
            best = (count, order, route)
    return best


if __name__ == "__main__":
    total, dist = total_delay(data["routers"], data["entry_points"], data["wires"])
    print("Задержки в сети, точки входа", data["entry_points"])
    print("  расстояния:", dist)
    print("  сумма:", total)

    print()
    count, order, route = honeymoon(data["flights"], data["home"], data["cities"])
    print("Свадебное путешествие")
    print("  порядок городов:", order)
    print("  перелетов:", count)
    print("  маршрут:", " -> ".join(route))
