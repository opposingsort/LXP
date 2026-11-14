import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)

KEYS = data["keys"]


# 1. Кукушкино хеширование: две таблицы, у ключа только два возможных места
class CuckooHashTable:
    def __init__(self, size=11):
        self.size = size
        self.t1 = [None] * size
        self.t2 = [None] * size

    def h1(self, key):
        return key % self.size

    def h2(self, key):
        return (key // self.size) % self.size

    def search(self, key):
        if self.t1[self.h1(key)] == key:
            return 1, self.h1(key)
        if self.t2[self.h2(key)] == key:
            return 2, self.h2(key)
        return None

    # TODO: Сделай ограничение перекладываний и перестройку таблицы
    def insert(self, key):
        if self.search(key) is not None:
            return False
        for step in range(8):
            i = self.h1(key)
            old = self.t1[i]
            self.t1[i] = key
            if old is None:
                return True
            key = old

            i = self.h2(key)
            old = self.t2[i]
            self.t2[i] = key
            if old is None:
                return True
            key = old

        self.rehash(self.size * 2 + 1)
        return self.insert(key)

    def rehash(self, new_size):
        old_keys = []
        for k in self.t1 + self.t2:
            if k is not None:
                old_keys.append(k)
        self.size = new_size
        self.t1 = [None] * new_size
        self.t2 = [None] * new_size
        for k in old_keys:
            self.insert(k)

    def delete(self, key):
        place = self.search(key)
        if place is None:
            return False
        if place[0] == 1:
            self.t1[place[1]] = None
        else:
            self.t2[place[1]] = None
        return True


# 2. Робин Гуд: линейное пробирование, но кто дальше от дома - тот и занимает ячейку
class RobinHoodHashTable:
    def __init__(self, size=11):
        self.size = size
        self.slots = [None] * size

    def home(self, key):
        return key % self.size

    def dist(self, key, i):
        return (i - self.home(key)) % self.size

    def insert(self, key):
        i = self.home(key)
        d = 0
        for step in range(self.size):
            cur = self.slots[i]
            if cur is None:
                self.slots[i] = key
                return True
            if cur == key:
                return False
            if self.dist(cur, i) < d:
                self.slots[i] = key
                key = cur
                d = self.dist(key, i)
            i = (i + 1) % self.size
            d += 1
        raise Exception("таблица заполнена")

    # возвращает (индекс или None, сколько проверок)
    def search(self, key):
        i = self.home(key)
        d = 0
        while self.slots[i] is not None and d <= self.dist(self.slots[i], i):
            if self.slots[i] == key:
                return i, d + 1
            i = (i + 1) % self.size
            d += 1
        return None, d + 1

    # без пометок DELETED, просто сдвигаем следующие назад
    def delete(self, key):
        i, checks = self.search(key)
        if i is None:
            return False
        j = (i + 1) % self.size
        while self.slots[j] is not None and self.dist(self.slots[j], j) > 0:
            self.slots[i] = self.slots[j]
            i = j
            j = (j + 1) % self.size
        self.slots[i] = None
        return True

    def distances(self):
        res = []
        for i in range(self.size):
            if self.slots[i] is None:
                res.append(None)
            else:
                res.append(self.dist(self.slots[i], i))
        return res


# 3. Связанное хеширование: массив + поле next, коллизии кладем в подвал в конце
class CoalescedHashTable:
    def __init__(self, size=11, cellar=3):
        self.m = size
        self.total = size + cellar
        self.keys = [None] * self.total
        self.next = [-1] * self.total
        self.free = self.total - 1

    def insert(self, key):
        i = key % self.m
        if self.keys[i] is None:
            self.keys[i] = key
            return True
        # идем до конца цепочки
        while True:
            if self.keys[i] == key:
                return False
            if self.next[i] == -1:
                break
            i = self.next[i]
        while self.free >= 0 and self.keys[self.free] is not None:
            self.free -= 1
        if self.free < 0:
            raise Exception("таблица заполнена")
        self.keys[self.free] = key
        self.next[i] = self.free
        return True

    def search(self, key):
        i = key % self.m
        checks = 0
        while i != -1 and self.keys[i] is not None:
            checks += 1
            if self.keys[i] == key:
                return i, checks
            i = self.next[i]
        return None, checks


if __name__ == "__main__":
    print("ключи:", KEYS, "размер 11")

    print()
    print("Кукушкино хеширование")
    c = CuckooHashTable()
    for k in KEYS:
        old_size = c.size
        c.insert(k)
        if c.size != old_size:
            print("  на ключе", k, "цикл, перестроили до размера", c.size)
    print("  T1:", c.t1)
    print("  T2:", c.t2)
    print("  поиск 53:", c.search(53))

    print()
    print("Robin Hood")
    r = RobinHoodHashTable()
    for k in KEYS:
        r.insert(k)
    print("  ячейки:", r.slots)
    print("  расстояния:", r.distances())
    print("  поиск 40:", r.search(40))
    print("  поиск 51:", r.search(51))
    r.delete(31)
    print("  удалили 31:", r.slots)

    print()
    print("Связанное хеширование (11 + 3 в подвале)")
    co = CoalescedHashTable()
    for k in KEYS:
        co.insert(k)
    print("  keys:", co.keys)
    print("  next:", co.next)
    print("  поиск 53:", co.search(53))
    print("  поиск 40:", co.search(40))
