import json
import os

path = os.path.join(os.path.dirname(__file__), "data.json")
with open(path, encoding="utf-8") as f:
    data = json.load(f)


class Request:
    def __init__(self, id, title, priority):
        self.id = id
        self.title = title
        self.priority = priority

    def __repr__(self):
        return "Request(" + str(self.id) + ", " + self.title + ", " + str(self.priority) + ")"


class TreeNode:
    def __init__(self, request):
        self.request = request
        self.left = None
        self.right = None


REQUESTS = []
for r in data["requests"]:
    REQUESTS.append(Request(r["id"], r["title"], r["priority"]))


# дерево

def insert(root, req):
    if root is None:
        return TreeNode(req), True
    node = root
    while True:
        if req.id == node.request.id:
            return root, False
        if req.id < node.request.id:
            if node.left is None:
                node.left = TreeNode(req)
                return root, True
            node = node.left
        else:
            if node.right is None:
                node.right = TreeNode(req)
                return root, True
            node = node.right


def build_tree(requests):
    root = None
    for req in requests:
        root, ok = insert(root, req)
    return root


def preorder(node):
    if node is None:
        return []
    return [node.request] + preorder(node.left) + preorder(node.right)


def inorder(node):
    if node is None:
        return []
    return inorder(node.left) + [node.request] + inorder(node.right)


def postorder(node):
    if node is None:
        return []
    return postorder(node.left) + postorder(node.right) + [node.request]


def level_order(root):
    res = []
    if root is None:
        return res
    queue = [root]
    while len(queue) > 0:
        node = queue.pop(0)
        res.append(node.request)
        if node.left is not None:
            queue.append(node.left)
        if node.right is not None:
            queue.append(node.right)
    return res


def levels(root):
    res = []
    if root is None:
        return res
    cur = [root]
    while len(cur) > 0:
        row = []
        nxt = []
        for node in cur:
            row.append(node.request)
            if node.left is not None:
                nxt.append(node.left)
            if node.right is not None:
                nxt.append(node.right)
        res.append(row)
        cur = nxt
    return res


def search(root, req_id):
    path = []
    node = root
    while node is not None:
        path.append(node.request.id)
        if req_id == node.request.id:
            return node.request, path
        if req_id < node.request.id:
            node = node.left
        else:
            node = node.right
    return None, path


def find_min(root):
    if root is None:
        return None
    while root.left is not None:
        root = root.left
    return root.request


def find_max(root):
    if root is None:
        return None
    while root.right is not None:
        root = root.right
    return root.request


def count_nodes(root):
    if root is None:
        return 0
    return 1 + count_nodes(root.left) + count_nodes(root.right)


def count_leaves(root):
    if root is None:
        return 0
    if root.left is None and root.right is None:
        return 1
    return count_leaves(root.left) + count_leaves(root.right)


def height(root):
    if root is None:
        return 0
    return 1 + max(height(root.left), height(root.right))


def get_depth(root, req_id):
    req, path = search(root, req_id)
    if req is None:
        return -1
    return len(path) - 1


# TODO: Сделай проверку BST с границами min/max, а не только по детям
def validate_bst(root, low=None, high=None):
    if root is None:
        return True
    k = root.request.id
    if low is not None and k <= low:
        return False
    if high is not None and k >= high:
        return False
    return validate_bst(root.left, low, k) and validate_bst(root.right, k, high)


def delete(root, req_id):
    if root is None:
        return None, False
    if req_id < root.request.id:
        root.left, ok = delete(root.left, req_id)
        return root, ok
    if req_id > root.request.id:
        root.right, ok = delete(root.right, req_id)
        return root, ok

    if root.left is None:
        return root.right, True
    if root.right is None:
        return root.left, True

    # два потомка - берем минимум справа
    m = root.right
    while m.left is not None:
        m = m.left
    root.request = m.request
    root.right, ok = delete(root.right, m.request.id)
    return root, True


# куча

# сравниваю по приоритету, если он одинаковый - по id
def bigger(a, b):
    if a.priority != b.priority:
        return a.priority > b.priority
    return a.id > b.id


def sift_down(arr, n, i):
    while True:
        l = 2 * i + 1
        r = 2 * i + 2
        big = i
        if l < n and bigger(arr[l], arr[big]):
            big = l
        if r < n and bigger(arr[r], arr[big]):
            big = r
        if big == i:
            break
        arr[i], arr[big] = arr[big], arr[i]
        i = big


def build_max_heap(arr):
    for i in range(len(arr) // 2 - 1, -1, -1):
        sift_down(arr, len(arr), i)
    return arr


def is_max_heap(arr):
    for i in range(1, len(arr)):
        if bigger(arr[i], arr[(i - 1) // 2]):
            return False
    return True


def heap_sort(arr):
    build_max_heap(arr)
    for end in range(len(arr) - 1, 0, -1):
        arr[0], arr[end] = arr[end], arr[0]
        sift_down(arr, end, 0)
    return arr


def fmt(requests):
    parts = []
    for r in requests:
        parts.append(str(r.id) + "(" + str(r.priority) + ")")
    return ", ".join(parts)


def ids(requests):
    res = []
    for r in requests:
        res.append(r.id)
    return res


def print_info(root, title):
    print()
    print(title)
    print("  inorder:", ids(inorder(root)))
    print("  узлов:", count_nodes(root), "высота:", height(root), "bst ok:", validate_bst(root))


if __name__ == "__main__":
    root = build_tree(REQUESTS)

    print("Этап 1. Дерево по уровням")
    for row in levels(root):
        print("  " + fmt(row))

    print()
    print("Этап 2. Обходы")
    print("  прямой:", ids(preorder(root)))
    print("  симметричный:", ids(inorder(root)))
    print("  обратный:", ids(postorder(root)))
    print("  по уровням:", ids(level_order(root)))

    print()
    print("Этап 3. Поиск")
    req, path = search(root, 65)
    print("  65:", req, "путь:", path)
    req, path = search(root, 99)
    print("  99:", req, "путь:", path)
    print("  узлов:", count_nodes(root), "листьев:", count_leaves(root), "высота:", height(root))
    print("  min:", find_min(root).id, "max:", find_max(root).id)
    print("  глубина 65:", get_depth(root, 65))
    print("  bst ok:", validate_bst(root))

    print()
    print("Этап 4. Изменение дерева")
    root, ok = insert(root, Request(37, "Утечка данных", 16))
    print_info(root, "добавил 37: " + str(ok))
    root, ok = insert(root, Request(50, "Дубликат", 1))
    print_info(root, "еще раз 50: " + str(ok))
    root, ok = delete(root, 10)
    print_info(root, "удалил 10 (лист): " + str(ok))
    root, ok = delete(root, 35)
    print_info(root, "удалил 35 (один потомок): " + str(ok))
    root, ok = delete(root, 70)
    print_info(root, "удалил 70 (два потомка): " + str(ok))
    root, ok = delete(root, 999)
    print_info(root, "удалил 999 (такого нет): " + str(ok))

    print()
    print("Этап 5. Куча")
    arr = inorder(root)
    print("  массив:", fmt(arr))
    build_max_heap(arr)
    print("  куча:", fmt(arr))
    start = 0
    width = 1
    lvl = 0
    while start < len(arr):
        print("  уровень", lvl, ":", fmt(arr[start:start + width]))
        start += width
        width *= 2
        lvl += 1
    print("  is_max_heap:", is_max_heap(arr))

    print()
    print("Этап 6. Сортировка кучей")
    arr = inorder(root)
    heap_sort(arr)
    print("  по возрастанию:", fmt(arr))
    print("  сначала срочные:")
    for i in range(len(arr) - 1, -1, -1):
        r = arr[i]
        print("   ", r.priority, r.id, r.title)
