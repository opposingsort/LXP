import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

GRAPH = data["graph"]


def bfs(g, start):
    visited = [start]
    queue = [start]
    order = []
    while len(queue) > 0:
        v = queue.pop(0)
        order.append(v)
        for u in g[v]:
            if u not in visited:
                visited.append(u)
                queue.append(u)
    return order


def dfs(g, v, visited=None):
    if visited is None:
        visited = []
    visited.append(v)
    for u in g[v]:
        if u not in visited:
            dfs(g, u, visited)
    return visited


# TODO: Сделай соседей в стек в обратном порядке
def dfs_stack(g, start):
    visited = []
    stack = [start]
    while len(stack) > 0:
        v = stack.pop()
        if v in visited:
            continue
        visited.append(v)
        for i in range(len(g[v]) - 1, -1, -1):
            stack.append(g[v][i])
    return visited


if __name__ == "__main__":
    print("BFS:", bfs(GRAPH, "A"))
    print("DFS рекурсия:", dfs(GRAPH, "A"))
    print("DFS стек:", dfs_stack(GRAPH, "A"))
