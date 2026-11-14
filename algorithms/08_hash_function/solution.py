import json
import os
import random

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

KEYS = data["keys"]
SIZE = data["size"]


# 1) все пары, O(n^2)
def duplicates_naive(a):
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            if a[i] == a[j]:
                return True
    return False


# 2) сортировка, O(n log n)
def duplicates_sort(a):
    b = sorted(a)
    for i in range(len(b) - 1):
        if b[i] == b[i + 1]:
            return True
    return False


# 3) через set, O(n) в среднем
def duplicates_hash(a):
    seen = set()
    for x in a:
        if x in seen:
            return True
        seen.add(x)
    return False


# 4) если все числа <= k, массив флагов, O(k)
def duplicates_counting(a, k):
    seen = [False] * (k + 1)
    for x in a:
        if seen[x]:
            return True
        seen[x] = True
    return False


def h(k):
    return (11 * k + 4) % SIZE


def chaining(keys):
    table = []
    for i in range(SIZE):
        table.append([])
    for k in keys:
        table[h(k)].append(k)
    return table


def linear_probing(keys):
    table = [None] * SIZE
    steps = []
    for k in keys:
        i = h(k)
        busy = []
        while table[i] is not None:
            busy.append(i)
            i = (i + 1) % SIZE
        table[i] = k
        steps.append((k, h(k), busy, i))
    return table, steps


if __name__ == "__main__":
    a = random.sample(range(1, 1000), 200)
    print("без повторов:", duplicates_naive(a), duplicates_sort(a), duplicates_hash(a), duplicates_counting(a, max(a)))
    b = [5, 3, 9, 1, 3]
    print("с повтором:", duplicates_naive(b), duplicates_sort(b), duplicates_hash(b), duplicates_counting(b, max(b)))

    print()
    print("h(k) = (11k + 4) mod 9")
    for k in KEYS:
        print("  h(" + str(k) + ") =", 11 * k + 4, "mod 9 =", h(k))

    print()
    print("метод цепочек:")
    t = chaining(KEYS)
    for i in range(SIZE):
        print(" ", i, ":", t[i])

    print()
    print("линейное пробирование:")
    table, steps = linear_probing(KEYS)
    for s in steps:
        print(" ", s[0], ": адрес", s[1], "заняты", s[2], "-> ячейка", s[3])
    for i in range(SIZE):
        print("  [" + str(i) + "]", table[i])
