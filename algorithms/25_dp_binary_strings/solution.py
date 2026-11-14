def count_sequences(n):
    if n < 1:
        return 0
    k = [0] * (n + 1)
    k[1] = 2
    if n >= 2:
        k[2] = 3
    for i in range(3, n + 1):
        k[i] = k[i - 1] + k[i - 2]
    return k[n]


# все строки из 0 и 1 длины n
def all_strings(n):
    if n == 0:
        return [""]
    res = []
    for s in all_strings(n - 1):
        res.append(s + "0")
        res.append(s + "1")
    return res


def sequences(n):
    res = []
    for s in all_strings(n):
        if "11" not in s:
            res.append(s)
    return res


# перебором, чтобы проверить ДП
def brute_force(n):
    return len(sequences(n))


if __name__ == "__main__":
    print("n  дп  перебор")
    for n in range(1, 13):
        print(n, count_sequences(n), brute_force(n))
    print("n = 4:", sequences(4))
    print("n = 64:", count_sequences(64))
