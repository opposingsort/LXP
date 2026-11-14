import json
import os
import random

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

KEYS = data["keys"]
SIZE = data["size"]


# Задание 1
def h_random(x):
    return random.randint(0, 3000)


def h_mod(x):
    return x % 1301


def h_len(x):
    return len(str(x))


def h_digit_sum(x):
    s = str(x)
    return int(s[0]) + int(s[1]) + int(s[2]) + int(s[3])


def h_base5(x):
    s = str(x)
    return int(s[0]) + int(s[1]) * 5 + int(s[2]) * 25 + int(s[3]) * 125


# сколько разных адресов получилось и сколько ключей в самой забитой ячейке
def stats(func):
    counts = {}
    for x in range(1000, 10000):
        a = func(x)
        if a in counts:
            counts[a] += 1
        else:
            counts[a] = 1
    return len(counts), max(counts.values())


def same_result(func):
    for x in range(1000, 1100):
        if func(x) != func(x):
            return False
    return True


# Задание 2
def chaining():
    table = []
    for i in range(SIZE):
        table.append([])
    for k in KEYS:
        table[k % SIZE].append(k)
    return table


def linear_probing():
    table = [None] * SIZE
    log = []
    for k in KEYS:
        i = k % SIZE
        busy = []
        while table[i] is not None:
            busy.append(i)
            i = (i + 1) % SIZE
        table[i] = k
        log.append((k, k % SIZE, busy, i))
    return table, log


if __name__ == "__main__":
    print("Задание 1")
    funcs = [
        ("random(0, 3000)", h_random),
        ("x mod 1301", h_mod),
        ("len(x)", h_len),
        ("сумма цифр", h_digit_sum),
        ("x0 + 5x1 + 25x2 + 125x3", h_base5),
    ]
    for name, func in funcs:
        cnt, worst = stats(func)
        print(" ", name)
        print("    всегда один результат:", same_result(func))
        print("    разных адресов:", cnt, "максимум в ячейке:", worst)

    print()
    print("Задание 2, k mod 9")
    print("цепочки:")
    t = chaining()
    for i in range(SIZE):
        print(" ", i, ":", t[i])

    print("линейное пробирование:")
    table, log = linear_probing()
    for row in log:
        print(" ", row[0], ": адрес", row[1], "заняты", row[2], "->", row[3])
    print(" ", table)
