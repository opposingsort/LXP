import json
import sqlite3

from config import settings
from models.comment import Comment
from models.task import Task, now

# лента событий только в памяти, она нужна просто для показа
activity = []
last_activity_id = 0


def next_activity_id():
    global last_activity_id
    last_activity_id += 1
    return last_activity_id


def connect():
    conn = sqlite3.connect(settings.db_file)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = connect()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL DEFAULT '',
            status TEXT NOT NULL DEFAULT 'todo',
            author TEXT NOT NULL,
            assignee TEXT,
            created_at TEXT NOT NULL
        )
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_id INTEGER NOT NULL,
            author TEXT NOT NULL,
            text TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    """)
    conn.commit()

    count = conn.execute("SELECT COUNT(*) FROM tasks").fetchone()[0]
    conn.close()

    # чтобы при первом запуске доска была не пустая
    if count == 0:
        with open("seed_data.json", encoding="utf-8") as f:
            seed = json.load(f)
        for t in seed:
            add_task(t["title"], t["description"], t["author"], t["assignee"], t["status"])


def get_tasks():
    conn = connect()
    rows = conn.execute("SELECT * FROM tasks ORDER BY id").fetchall()
    conn.close()
    return [Task(**dict(row)) for row in rows]


def get_task(task_id):
    conn = connect()
    row = conn.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
    conn.close()
    if row is None:
        return None
    return Task(**dict(row))


def add_task(title, description, author, assignee, status="todo"):
    conn = connect()
    cur = conn.execute(
        "INSERT INTO tasks (title, description, status, author, assignee, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        (title, description, status, author, assignee, now().isoformat()),
    )
    conn.commit()
    task_id = cur.lastrowid
    conn.close()
    return get_task(task_id)


# TODO: Сделай параметры через ?, а не склейкой строки (sql инъекция)
def save_task(task):
    conn = connect()
    conn.execute(
        "UPDATE tasks SET status = ?, assignee = ? WHERE id = ?",
        (task.status, task.assignee, task.id),
    )
    conn.commit()
    conn.close()


def delete_task(task_id):
    conn = connect()
    conn.execute("DELETE FROM comments WHERE task_id = ?", (task_id,))
    conn.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    conn.commit()
    conn.close()


def get_comments(task_id):
    conn = connect()
    rows = conn.execute("SELECT * FROM comments WHERE task_id = ? ORDER BY id", (task_id,)).fetchall()
    conn.close()
    return [Comment(**dict(row)) for row in rows]


def add_comment(task_id, author, text):
    conn = connect()
    created_at = now()
    cur = conn.execute(
        "INSERT INTO comments (task_id, author, text, created_at) VALUES (?, ?, ?, ?)",
        (task_id, author, text, created_at.isoformat()),
    )
    conn.commit()
    comment = Comment(id=cur.lastrowid, task_id=task_id, author=author, text=text, created_at=created_at)
    conn.close()
    return comment
