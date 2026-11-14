import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

VERTICES = data["vertices"]
EDGES = data["edges"]


def adjacency(vertices, edges):
    g = {}
    for v in vertices:
        g[v] = []
    for e in edges:
        g[e[0]].append(e[1])
        g[e[1]].append(e[0])
    for v in g:
        g[v].sort()
    return g


def degrees(g):
    res = {}
    for v in g:
        res[v] = len(g[v])
    return res


def is_walk(g, way):
    for i in range(len(way) - 1):
        if way[i + 1] not in g[way[i]]:
            return False
    return True


def is_simple_path(g, way):
    if not is_walk(g, way):
        return False
    return len(set(way)) == len(way)


# TODO: Сделай проверку, что в цикле минимум 3 разные вершины
def is_cycle(g, way):
    if len(way) < 4:
        return False
    if way[0] != way[-1]:
        return False
    if not is_walk(g, way):
        return False
    inner = way[:-1]
    if len(set(inner)) != len(inner):
        return False
    return True


def is_connected(g):
    start = list(g.keys())[0]
    seen = [start]
    queue = [start]
    while len(queue) > 0:
        v = queue.pop(0)
        for u in g[v]:
            if u not in seen:
                seen.append(u)
                queue.append(u)
    return len(seen) == len(g)


def shortest_path(g, start, goal):
    parent = {start: None}
    queue = [start]
    while len(queue) > 0:
        v = queue.pop(0)
        if v == goal:
            break
        for u in g[v]:
            if u not in parent:
                parent[u] = v
                queue.append(u)
    if goal not in parent:
        return None
    way = []
    cur = goal
    while cur is not None:
        way.append(cur)
        cur = parent[cur]
    way.reverse()
    return way


if __name__ == "__main__":
    g = adjacency(VERTICES, EDGES)
    print("порядок |V| =", len(VERTICES))
    print("размер |E| =", len(EDGES))
    d = degrees(g)
    print("степени:", d)
    print("сумма степеней:", sum(d.values()), "= 2|E|")

    walk = ["A", "B", "C", "A", "B", "D"]
    simple = ["A", "B", "D"]
    cycle = ["A", "B", "C", "A"]
    print("маршрут", walk, is_walk(g, walk))
    print("простой путь", simple, is_simple_path(g, simple))
    print("цикл", cycle, is_cycle(g, cycle))

    print("список смежности:")
    for v in g:
        print(" ", v, ":", g[v])
    print("связный:", is_connected(g))
    way = shortest_path(g, "A", "E")
    print("кратчайший путь A -> E:", way, "ребер:", len(way) - 1)
