import hashlib
import os
import zlib


# 1. проверка целостности файла
def file_checksum(data):
    return hashlib.sha256(data).hexdigest()


# 2. хранение паролей
# TODO: Сделай соль и pbkdf2 вместо простого sha256
def hash_password(password, salt=None):
    if salt is None:
        salt = os.urandom(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 100000)
    return salt, digest


def check_password(password, salt, digest):
    s, d = hash_password(password, salt)
    return d == digest


# 3. дедупликация - одинаковые блоки храним один раз
def deduplicate(chunks):
    store = {}
    refs = []
    for c in chunks:
        key = hashlib.sha1(c).hexdigest()
        if key not in store:
            store[key] = c
        refs.append(key)
    return store, refs


# 4. поиск подстроки Рабина-Карпа
def rabin_karp(text, pattern):
    base = 256
    mod = 1000000007
    n = len(text)
    m = len(pattern)
    if m > n:
        return []

    high = 1
    for i in range(m - 1):
        high = high * base % mod

    p = 0
    t = 0
    for i in range(m):
        p = (p * base + ord(pattern[i])) % mod
        t = (t * base + ord(text[i])) % mod

    res = []
    for i in range(n - m + 1):
        if p == t and text[i:i + m] == pattern:
            res.append(i)
        if i + m < n:
            t = (t - ord(text[i]) * high) % mod
            t = (t * base + ord(text[i + m])) % mod
    return res


# 5. фильтр Блума
class BloomFilter:
    def __init__(self, size=1000, k=3):
        self.size = size
        self.k = k
        self.bits = [0] * size

    def positions(self, item):
        a = zlib.crc32(item.encode())
        b = zlib.adler32(item.encode())
        res = []
        for i in range(self.k):
            res.append((a + i * b) % self.size)
        return res

    def add(self, item):
        for p in self.positions(item):
            self.bits[p] = 1

    def check(self, item):
        for p in self.positions(item):
            if self.bits[p] == 0:
                return False
        return True


# 6. консистентное хеширование
def md5_int(s):
    return int(hashlib.md5(s.encode()).hexdigest(), 16)


class HashRing:
    def __init__(self, servers, copies=50):
        self.ring = []
        for s in servers:
            for i in range(copies):
                self.ring.append((md5_int(s + "#" + str(i)), s))
        self.ring.sort()

    def get_server(self, key):
        hk = md5_int(key)
        for point, server in self.ring:
            if point >= hk:
                return server
        return self.ring[0][1]


if __name__ == "__main__":
    print("1. sha256 файла:")
    print("  ", file_checksum(b"lecture notes v1"))
    print("   поменяли один символ:")
    print("  ", file_checksum(b"lecture notes v2"))

    salt, digest = hash_password("qwerty123")
    print("2. пароль верный:", check_password("qwerty123", salt, digest))
    print("   пароль неверный:", check_password("qwerty124", salt, digest))

    store, refs = deduplicate([b"AAAA", b"BBBB", b"AAAA", b"CCCC", b"AAAA"])
    print("3. блоков:", len(refs), "хранится:", len(store))

    print("4. 'cad' в 'abracadabra cadabra':", rabin_karp("abracadabra cadabra", "cad"))

    bf = BloomFilter()
    bf.add("ivan")
    bf.add("olga")
    bf.add("petr")
    print("5. ivan:", bf.check("ivan"), "anna:", bf.check("anna"))

    keys = []
    for i in range(1000):
        keys.append("user:" + str(i))
    ring = HashRing(["cache-1", "cache-2", "cache-3"])
    before = []
    for k in keys:
        before.append(ring.get_server(k))
    ring = HashRing(["cache-1", "cache-2", "cache-3", "cache-4"])
    moved = 0
    for i in range(len(keys)):
        if ring.get_server(keys[i]) != before[i]:
            moved += 1
    print("6. добавили 4-й сервер, переехало ключей:", moved, "из 1000")
