import json
import os
import random

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    RECORDS = json.load(f)


# Этап 1
class Equipment:
    def __init__(self, id, name, room, status):
        if type(id) != int or id <= 0:
            raise ValueError("инвентарный номер должен быть положительным числом, а пришло " + str(id))
        self.id = id
        self.name = name
        self.room = room
        self.status = status

    def __repr__(self):
        return "Equipment(" + str(self.id) + ", " + self.name + ", " + self.room + ", " + self.status + ")"


def records():
    res = []
    for row in RECORDS:
        res.append(Equipment(row[0], row[1], row[2], row[3]))
    return res


# Этап 2
def division_hash(key, m):
    return key % m


def mixed_hash(key, m):
    return ((7 * key + 3) % 101) % m


class Distribution:
    pass


def analyze_distribution(keys, m, hash_func):
    counts = [0] * m
    res = Distribution()
    res.addresses = []
    res.collisions = 0
    for k in keys:
        a = hash_func(k, m)
        res.addresses.append(a)
        if counts[a] > 0:
            res.collisions += 1
        counts[a] += 1
    res.occupied = 0
    for c in counts:
        if c > 0:
            res.occupied += 1
    res.empty = m - res.occupied
    res.max_in_bucket = max(counts)
    res.load_factor = len(keys) / m
    return res


# Этап 3-4: метод цепочек (свой связный список)
class ChainNode:
    def __init__(self, item):
        self.data = item
        self.next = None


class ChainedHashTable:
    def __init__(self, capacity=13):
        self.capacity = capacity
        self.buckets = [None] * capacity
        self.size = 0

    def index(self, key):
        return key % self.capacity

    def insert(self, item):
        i = self.index(item.id)
        node = self.buckets[i]
        if node is None:
            self.buckets[i] = ChainNode(item)
            self.size += 1
            return True
        while True:
            if node.data.id == item.id:
                return False
            if node.next is None:
                node.next = ChainNode(item)
                self.size += 1
                return True
            node = node.next

    # возвращает запись и все id, которые посмотрели по пути
    def trace(self, key):
        seen = []
        node = self.buckets[self.index(key)]
        while node is not None:
            seen.append(node.data.id)
            if node.data.id == key:
                return node.data, seen
            node = node.next
        return None, seen

    def search(self, key):
        item, seen = self.trace(key)
        return item, len(seen)

    def contains(self, key):
        item, cnt = self.search(key)
        return item is not None

    def update(self, key, room=None, status=None):
        item, cnt = self.search(key)
        if item is None:
            return False
        if room is not None:
            item.room = room
        if status is not None:
            item.status = status
        return True

    def delete(self, key):
        i = self.index(key)
        prev = None
        node = self.buckets[i]
        while node is not None:
            if node.data.id == key:
                if prev is None:
                    self.buckets[i] = node.next
                else:
                    prev.next = node.next
                self.size -= 1
                return True
            prev = node
            node = node.next
        return False

    def load_factor(self):
        return self.size / self.capacity

    def chain(self, i):
        res = []
        node = self.buckets[i]
        while node is not None:
            res.append(node.data.id)
            node = node.next
        return res

    def print_table(self):
        for i in range(self.capacity):
            print("  " + str(i) + ":", self.chain(i))


# Этап 5-9: открытая адресация
EMPTY = None
DELETED = "DELETED"

LINEAR = "линейное"
QUADRATIC = "квадратичное"
DOUBLE = "двойное"


def probe(key, i, m, strategy):
    home = key % m
    if strategy == LINEAR:
        return (home + i) % m
    if strategy == QUADRATIC:
        return (home + i * i) % m
    step = 1 + key % (m - 1)
    return (home + i * step) % m


def is_prime(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True


def next_prime(n):
    while not is_prime(n):
        n += 1
    return n


class InsertResult:
    def __init__(self, inserted, index, probes, collisions):
        self.inserted = inserted
        self.index = index
        self.probes = probes
        self.collisions = collisions


class OpenAddressHashTable:
    def __init__(self, capacity=13, strategy=LINEAR, auto_resize=False):
        self.capacity = capacity
        self.strategy = strategy
        self.auto_resize = auto_resize
        self.data = [EMPTY] * capacity
        self.size = 0
        self.deleted_count = 0
        self.resized = []

    # TODO: Сделай поиск до EMPTY, запоминая первый DELETED
    def insert(self, item):
        if self.auto_resize and (self.size + 1) / self.capacity > 0.7:
            new_cap = next_prime(2 * self.capacity)
            self.resized.append((self.capacity, new_cap))
            self.rehash(new_cap)

        probes = 0
        collisions = 0
        first_deleted = -1
        target = -1
        for i in range(self.capacity):
            idx = probe(item.id, i, self.capacity, self.strategy)
            probes += 1
            cell = self.data[idx]
            if cell is EMPTY:
                if first_deleted != -1:
                    target = first_deleted
                else:
                    target = idx
                break
            if cell == DELETED:
                if first_deleted == -1:
                    first_deleted = idx
                continue
            if cell.id == item.id:
                return InsertResult(False, idx, probes, collisions)
            collisions += 1

        if target == -1:
            if first_deleted == -1:
                return InsertResult(False, -1, probes, collisions)
            target = first_deleted

        if self.data[target] == DELETED:
            self.deleted_count -= 1
        self.data[target] = item
        self.size += 1
        return InsertResult(True, target, probes, collisions)

    # возвращает (запись, список индексов по пути, число проверок)
    def search(self, key):
        visited = []
        for i in range(self.capacity):
            idx = probe(key, i, self.capacity, self.strategy)
            visited.append(idx)
            cell = self.data[idx]
            if cell is EMPTY:
                break
            if cell != DELETED and cell.id == key:
                return cell, visited, len(visited)
        return None, visited, len(visited)

    def contains(self, key):
        return self.search(key)[0] is not None

    def update(self, key, room=None, status=None):
        item = self.search(key)[0]
        if item is None:
            return False
        if room is not None:
            item.room = room
        if status is not None:
            item.status = status
        return True

    def delete(self, key):
        item, visited, cnt = self.search(key)
        if item is None:
            return False
        self.data[visited[-1]] = DELETED
        self.size -= 1
        self.deleted_count += 1
        return True

    def load_factor(self):
        return self.size / self.capacity

    def rehash(self, new_cap):
        old = []
        for cell in self.data:
            if cell is not EMPTY and cell != DELETED:
                old.append(cell)
        auto = self.auto_resize
        self.auto_resize = False
        self.capacity = new_cap
        self.data = [EMPTY] * new_cap
        self.size = 0
        self.deleted_count = 0
        for item in old:
            self.insert(item)
        self.auto_resize = auto

    def cell(self, i):
        c = self.data[i]
        if c is EMPTY:
            return "-"
        if c == DELETED:
            return "DELETED"
        return str(c.id)


def path_text(table, visited):
    parts = []
    for i in visited:
        if table.data[i] == DELETED:
            parts.append(str(i) + "(DELETED)")
        else:
            parts.append(str(i))
    return " -> ".join(parts)


def print_tables(tables):
    print("  i  | линейное | квадратичное | двойное")
    for i in range(tables[0].capacity):
        print("  " + str(i).ljust(3) + "| " + tables[0].cell(i).ljust(9) + "| " + tables[1].cell(i).ljust(13) + "| " + tables[2].cell(i))


def build_open_tables(auto_resize=False):
    tables = [
        OpenAddressHashTable(13, LINEAR, auto_resize),
        OpenAddressHashTable(13, QUADRATIC, auto_resize),
        OpenAddressHashTable(13, DOUBLE, auto_resize),
    ]
    stats = []
    for t in tables:
        collisions = 0
        probes = 0
        for rec in records():
            r = t.insert(rec)
            collisions += r.collisions
            probes += r.probes
        stats.append((collisions, probes))
    return tables, stats


# Этап 10
def longest_cluster(table):
    best = 0
    run = 0
    # проходим два раза, потому что кластер может идти через конец массива в начало
    for cell in table.data + table.data:
        if cell is EMPTY:
            run = 0
        else:
            run += 1
        best = max(best, min(run, table.capacity))
    return best


def experiment(m=101):
    rnd = random.Random(7)
    rows = []
    for load in [0.25, 0.50, 0.70, 0.85]:
        n = round(load * m)
        pool = rnd.sample(range(1, 100000), n + 500)
        keys = pool[:n]
        missing = pool[n:]
        row = [load]

        # цепочки
        t = ChainedHashTable(m)
        collisions = 0
        total = 0
        mx = 0
        for k in keys:
            before = len(t.chain(k % m))
            if before > 0:
                collisions += 1
            total += before
            mx = max(mx, before)
            t.insert(Equipment(k, "", "", ""))
        hit = 0
        for k in keys:
            hit += t.search(k)[1]
        miss = 0
        for k in missing:
            miss += t.search(k)[1]
        empty = 0
        longest = 0
        for i in range(m):
            if t.buckets[i] is None:
                empty += 1
            longest = max(longest, len(t.chain(i)))
        row.append([collisions, total / n, mx, hit / n, miss / len(missing), longest, empty, 0])

        # открытая адресация
        for strategy in [LINEAR, QUADRATIC, DOUBLE]:
            t = OpenAddressHashTable(m, strategy)
            collisions = 0
            total = 0
            mx = 0
            failed = 0
            for k in keys:
                r = t.insert(Equipment(k, "", "", ""))
                if not r.inserted:
                    failed += 1
                collisions += r.collisions
                total += r.probes
                mx = max(mx, r.probes)
            hit = 0
            for k in keys:
                hit += t.search(k)[2]
            miss = 0
            for k in missing:
                miss += t.search(k)[2]
            empty = t.data.count(EMPTY)
            row.append([collisions, total / n, mx, hit / n, miss / len(missing), longest_cluster(t), empty, failed])
        rows.append(row)
    return rows


if __name__ == "__main__":
    print("Этап 1")
    print(" ", Equipment(26, "Проектор", "A-201", "Свободно"))
    try:
        Equipment(0, "Ошибка", "-", "-")
    except ValueError as e:
        print("  id = 0 не принимается:", e)

    print()
    print("Этап 2. m = 13")
    keys = []
    for r in RECORDS:
        keys.append(r[0])
    d = analyze_distribution(keys, 13, division_hash)
    x = analyze_distribution(keys, 13, mixed_hash)
    print("  ключ | деление | смешанная")
    for i in range(len(keys)):
        print("  " + str(keys[i]).ljust(5) + "| " + str(d.addresses[i]).ljust(8) + "| " + str(x.addresses[i]))
    print("  занятых бакетов:", d.occupied, x.occupied)
    print("  пустых бакетов:", d.empty, x.empty)
    print("  коллизий:", d.collisions, x.collisions)
    print("  макс в бакете:", d.max_in_bucket, x.max_in_bucket)
    print("  коэффициент заполнения:", round(d.load_factor, 3))

    print()
    print("Этап 3. Метод цепочек")
    ch = ChainedHashTable(13)
    for rec in records():
        ch.insert(rec)
    ch.print_table()
    print("  alpha =", round(ch.load_factor(), 3))
    for k in [42, 91]:
        item, seen = ch.trace(k)
        print("  поиск", k, ": бакет", k % 13, "просмотрели", seen, "найдено:", item is not None)

    print()
    print("Этап 4. Операции")
    print("  вставить 27 еще раз:", ch.insert(Equipment(27, "Маршрутизатор", "B-214", "Свободно")))
    ch.update(27, room="B-310", status="Выдано")
    print("  27 после update:", ch.search(27)[0])
    print("  вставить 195:", ch.insert(Equipment(195, "Документ-камера", "B-210", "Свободно")))
    print("  удалить 39:", ch.delete(39))
    print("  есть 52:", ch.contains(52), "есть 195:", ch.contains(195))
    print("  вставить 351:", ch.insert(Equipment(351, "VR-шлем", "B-212", "Свободно")))
    print("  бакет 0:", ch.chain(0))

    print()
    print("Этап 5. Открытая адресация, m = 13")
    tables, stats = build_open_tables()
    print_tables(tables)

    print()
    print("Этап 6. Сколько операций при вставке")
    for i in range(3):
        print(" ", tables[i].strategy, "- занятых встретили:", stats[i][0], "всего проверок:", stats[i][1])

    print()
    print("Этап 7. Поиск")
    for k in [42, 91]:
        for t in tables:
            item, visited, cnt = t.search(k)
            print(" ", k, t.strategy, "путь", path_text(t, visited), "проверок", cnt, "найдено:", item is not None)

    print()
    print("Этап 8. Удаление и DELETED")
    for t in tables:
        t.insert(Equipment(195, "Документ-камера", "B-210", "Свободно"))
        t.delete(39)
        item, visited, cnt = t.search(195)
        print(" ", t.strategy, "поиск 195:", path_text(t, visited), "найдено:", item is not None)

        # проверка: что будет если вместо DELETED поставить EMPTY
        test = OpenAddressHashTable(t.capacity, t.strategy)
        for i in range(t.capacity):
            if t.data[i] == DELETED:
                test.data[i] = EMPTY
            else:
                test.data[i] = t.data[i]
        print("    если DELETED заменить на EMPTY, найдено:", test.search(195)[0] is not None)

        r = t.insert(Equipment(351, "VR-шлем", "B-212", "Свободно"))
        print("    351 попал в ячейку", r.index, "deleted_count =", t.deleted_count)
    print_tables(tables)
    print("  записей:", tables[0].size, "alpha =", round(tables[0].load_factor(), 3))

    print()
    print("Этап 9. Расширение")
    for t in tables:
        t.auto_resize = True
        t.insert(Equipment(54, "Набор датчиков", "A-305", "Свободно"))
        print(" ", t.strategy, "расширение", t.resized, "capacity =", t.capacity, "size =", t.size,
              "deleted =", t.deleted_count, "alpha =", round(t.load_factor(), 3))
        filled = []
        for i in range(t.capacity):
            if t.cell(i) != "-":
                filled.append(str(i) + ":" + t.cell(i))
        print("   ", ", ".join(filled))

    print()
    print("Этап 10. Эксперимент, m = 101")
    names = ["цепочки", "линейное", "квадратичное", "двойное"]
    titles = [
        "коллизии при вставке",
        "среднее проверок при вставке",
        "макс проверок при вставке",
        "успешный поиск, среднее",
        "неуспешный поиск, среднее",
        "длинная цепочка / кластер",
        "пустых ячеек",
        "не вставилось",
    ]
    for row in experiment():
        print()
        print("  заполнение", row[0])
        print("  " + "".ljust(30) + "".join(n.rjust(14) for n in names))
        for j in range(len(titles)):
            line = "  " + titles[j].ljust(30)
            for col in row[1:]:
                line += str(round(col[j], 2)).rjust(14)
            print(line)
