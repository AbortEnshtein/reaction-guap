import time
from celery import Celery

app = Celery(
    "playground",
    broker="redis://localhost:6379/0",   # доска заказов
    backend="redis://localhost:6379/1",  # окно выдачи
)

@app.task
def add(x, y):
    print(f"Начинаю считать {x} + {y}...")
    time.sleep(5)  # притворяемся, что это долго
    return x + y
