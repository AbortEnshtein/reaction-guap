import time
from celery import Celery
import random
app = Celery(
    "playground",
    broker="redis://localhost:6379/0",   # доска заказов
    backend="redis://localhost:6379/1",  # окно выдачи
)

@app.task(autoretry_for=(ConnectionError,), max_retries=5,retry_backoff=True)
def add(x, y):
    print(f"Начинаю считать {x} + {y}...")
    time.sleep(20)
    return x + y

@app.task(autoretry_for=(ConnectionError,), max_retries=5,retry_backoff=True)
def divide(x, y):
    print(f"Начинаю считать {x} / {y}...")
    time.sleep(20)
    return x / y

@app.task(bind=True, max_retries=3, default_retry_delay=5)
def flaky(self):
    try:
        if random.random() < 0.7:
            raise ConnectionError("Неудача")
    except ConnectionError as exc:
        raise self.retry(exc=exc)

@app.task(autoretry_for=(ConnectionError,), max_retries=5,retry_backoff=True)
def greet(user):
    return (f"Привет {user['name']}, тебе {user['age']} лет?")

#@app.task(autoretry_for=(ConnectionError,), retry_backoff=True, max_retries=5)

@app.task()
def sleep():
    time.sleep(10000)
    return "Сон выспался"