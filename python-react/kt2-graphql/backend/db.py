from models.task import Category, Task

# данные в памяти, как в КТ 1.3
categories = [
    Category(id=1, name="Работа", color="blue"),
    Category(id=2, name="Дом", color="green"),
    Category(id=3, name="Учёба", color="orange"),
]

tasks = [
    Task(
        id=1,
        title="Подготовить отчёт",
        description="Квартальный отчёт по проекту",
        category=categories[0],
        internal_note="согласовать с руководителем",
    ),
    Task(id=2, title="Купить продукты", description="Молоко, хлеб, яйца", category=categories[1]),
    Task(id=3, title="Сделать лабу по Python", description="GraphQL на Strawberry", category=categories[2]),
]


def get_category(category_id):
    for c in categories:
        if c.id == category_id:
            return c
    return None


def get_task(task_id):
    for t in tasks:
        if t.id == task_id:
            return t
    return None


def next_task_id():
    new_id = 1
    for t in tasks:
        if t.id >= new_id:
            new_id = t.id + 1
    return new_id
