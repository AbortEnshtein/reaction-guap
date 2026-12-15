from fastapi_trainer.ml.topics.e5 import FILES, model_file


def main() -> None:
    for name in FILES:
        print(model_file(name, offline=False))


if __name__ == "__main__":
    main()